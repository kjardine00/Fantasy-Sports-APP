-- Migration: Update create_matchups_on_draft_completion for start_week (skipping weeks)
-- Date: 2025-02-08
-- Description: When draft completes, set league.start_week = next calendar week,
--              then create matchups from start_week to start_week+6 capped at 7.
--              Existing leagues (start_week NULL) keep behavior: matchups 1-7.

CREATE OR REPLACE FUNCTION create_matchups_on_draft_completion()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_league_id uuid;
    v_members uuid[];
    v_member_count integer;
    v_week integer;
    v_user1_id uuid;
    v_user2_id uuid;
    v_matchup_id uuid;
    v_i integer;
    v_j integer;
    v_has_bye boolean;
    v_rotated_members uuid[];
    v_rotation_offset integer;
    v_start_week integer;
    v_end_week integer;
    v_current_week integer;
BEGIN
    -- Only proceed if draft_status changed to 'completed'
    IF NEW.draft_status != 'completed' OR OLD.draft_status = 'completed' THEN
        RETURN NEW;
    END IF;

    v_league_id := NEW.id;

    -- Check if matchups already exist for this league
    IF EXISTS (SELECT 1 FROM matchups WHERE league_id = v_league_id LIMIT 1) THEN
        RETURN NEW;
    END IF;

    -- Get all active league members (exclude deleted members)
    SELECT ARRAY_AGG(user_id ORDER BY user_id)
    INTO v_members
    FROM leagues_members
    WHERE league_id = v_league_id
      AND status != 'Deleted'
      AND status IS NOT NULL;

    IF v_members IS NULL OR array_length(v_members, 1) IS NULL THEN
        RETURN NEW;
    END IF;

    v_member_count := array_length(v_members, 1);
    IF v_member_count < 1 THEN
        RETURN NEW;
    END IF;

    -- Set start_week for new leagues: first matchup week = next calendar week
    v_current_week := get_current_calendar_week();
    UPDATE leagues SET start_week = COALESCE(v_current_week, 0) + 1 WHERE id = v_league_id AND start_week IS NULL;
    SELECT COALESCE(start_week, 1) INTO v_start_week FROM leagues WHERE id = v_league_id;
    v_end_week := LEAST(v_start_week + 6, 7);

    v_has_bye := (v_member_count % 2) = 1;

    -- Create matchups from v_start_week to v_end_week (not 1..7)
    FOR v_week IN v_start_week..v_end_week LOOP
        v_rotated_members := ARRAY[v_members[1]];
        -- Rotation offset relative to first week of this league's schedule (week index 1 = v_start_week)
        v_rotation_offset := (v_week - v_start_week) % GREATEST(1, v_member_count - 1);

        FOR v_j IN 2..v_member_count LOOP
            v_i := ((v_j - 2 + v_rotation_offset) % (v_member_count - 1)) + 2;
            v_rotated_members := array_append(v_rotated_members, v_members[v_i]);
        END LOOP;

        v_i := 1;
        WHILE v_i <= (v_member_count / 2) LOOP
            v_user1_id := v_rotated_members[v_i];
            v_j := v_member_count - v_i + 1;

            IF v_has_bye AND v_i = ((v_member_count + 1) / 2) THEN
                v_user2_id := NULL;
            ELSE
                v_user2_id := v_rotated_members[v_j];
                IF v_user1_id = v_user2_id THEN
                    v_user2_id := NULL;
                END IF;
            END IF;

            v_matchup_id := gen_random_uuid();
            INSERT INTO matchups (
                id,
                league_id,
                user1_id,
                user2_id,
                week_number,
                user1_score,
                user2_score,
                winner_id,
                created_at,
                updated_at
            ) VALUES (
                v_matchup_id,
                v_league_id,
                v_user1_id,
                v_user2_id,
                v_week,
                NULL,
                NULL,
                NULL,
                now(),
                now()
            );

            v_i := v_i + 1;
        END LOOP;
    END LOOP;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
