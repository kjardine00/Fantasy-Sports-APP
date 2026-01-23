-- Migration: Create matchups when draft is completed
-- Date: 2025-01-26
-- Description: Creates a SECURITY DEFINER trigger that automatically generates round robin
--              matchups when a league's draft_status changes to 'completed'
--              - Distributes matchups across weeks 1-7
--              - Ensures user1 != user2
--              - Handles odd number of members (user2 can be null for bye weeks)
--              - Each user appears only once per week

-- ============================================
-- STEP 1: Create trigger function to generate matchups
-- ============================================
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
BEGIN
    -- Only proceed if draft_status changed to 'completed'
    IF NEW.draft_status != 'completed' OR OLD.draft_status = 'completed' THEN
        RETURN NEW;
    END IF;

    v_league_id := NEW.id;

    -- Check if matchups already exist for this league
    IF EXISTS (SELECT 1 FROM matchups WHERE league_id = v_league_id LIMIT 1) THEN
        -- Matchups already exist, don't create duplicates
        RETURN NEW;
    END IF;

    -- Get all active league members (exclude deleted members)
    -- Order by user_id for consistent results
    SELECT ARRAY_AGG(user_id ORDER BY user_id)
    INTO v_members
    FROM leagues_members
    WHERE league_id = v_league_id
      AND status != 'Deleted'
      AND status IS NOT NULL;

    -- If no members, exit
    IF v_members IS NULL OR array_length(v_members, 1) IS NULL THEN
        RETURN NEW;
    END IF;

    v_member_count := array_length(v_members, 1);

    -- Need at least 1 member
    IF v_member_count < 1 THEN
        RETURN NEW;
    END IF;

    -- Calculate if we have an odd number of members (will need bye weeks)
    v_has_bye := (v_member_count % 2) = 1;

    -- Standard round robin algorithm:
    -- Keep first team fixed, rotate others clockwise each week
    -- Week 1: [A, B, C, D] -> pairs: (A,D), (B,C)
    -- Week 2: [A, C, D, B] -> pairs: (A,B), (C,D)
    -- Week 3: [A, D, B, C] -> pairs: (A,C), (D,B)
    
    FOR v_week IN 1..7 LOOP
        -- Build rotated array for this week
        -- First element (index 1) stays fixed at position 1
        v_rotated_members := ARRAY[v_members[1]];
        
        -- For week w, rotate teams 2..n by (w-1) positions clockwise
        -- To build rotated array: for position j (where j=2..n), 
        -- we want the original member at position: ((j-2 + rotation) % (n-1)) + 2
        v_rotation_offset := (v_week - 1) % GREATEST(1, v_member_count - 1);
        
        -- Build rotated array: for each position j in 2..n, find which original member goes there
        FOR v_j IN 2..v_member_count LOOP
            -- Calculate which original position should be at rotated position j
            -- Original position = ((j - 2 + rotation) % (n-1)) + 2
            v_i := ((v_j - 2 + v_rotation_offset) % (v_member_count - 1)) + 2;
            v_rotated_members := array_append(v_rotated_members, v_members[v_i]);
        END LOOP;

        -- Create matchups by pairing: first vs last, second vs second-to-last, etc.
        -- For n teams: pairs are (1, n), (2, n-1), ..., (floor(n/2), ceil(n/2)+1)
        v_i := 1;
        WHILE v_i <= (v_member_count / 2) LOOP
            v_user1_id := v_rotated_members[v_i];
            v_j := v_member_count - v_i + 1;
            
            -- If odd number and we're at the middle position, this is the bye
            IF v_has_bye AND v_i = ((v_member_count + 1) / 2) THEN
                v_user2_id := NULL;
            ELSE
                v_user2_id := v_rotated_members[v_j];
                
                -- Safety check: ensure user1 != user2 (shouldn't happen, but be safe)
                IF v_user1_id = v_user2_id THEN
                    v_user2_id := NULL;
                END IF;
            END IF;

            -- Create the matchup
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

-- ============================================
-- STEP 2: Create trigger on leagues table
-- ============================================
DROP TRIGGER IF EXISTS trigger_create_matchups_on_draft_completion ON leagues;

CREATE TRIGGER trigger_create_matchups_on_draft_completion
    AFTER UPDATE OF draft_status ON leagues
    FOR EACH ROW
    WHEN (OLD.draft_status IS DISTINCT FROM NEW.draft_status AND NEW.draft_status = 'completed')
    EXECUTE FUNCTION create_matchups_on_draft_completion();
