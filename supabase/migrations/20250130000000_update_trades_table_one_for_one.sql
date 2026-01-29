-- Ensure trades table supports 1-for-1 trades
-- Adds from_player_id/to_player_id and default created_at

BEGIN;

-- Rename existing player_id to from_player_id
ALTER TABLE public.trades
  RENAME COLUMN player_id TO from_player_id;

-- Add the opposing player's id
ALTER TABLE public.trades
  ADD COLUMN to_player_id uuid NOT NULL REFERENCES public.players(id);

-- Ensure created_at defaults to now()
ALTER TABLE public.trades
  ALTER COLUMN created_at SET DEFAULT timezone('utc'::text, now());

COMMIT;

