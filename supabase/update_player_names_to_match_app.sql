-- Update players.name so they match app keys (character-data.ts / assets.ts).
-- Run in Supabase SQL Editor.

-- character-data uses "Bowser Jr" (no period); DB may have "Bowser Jr."
UPDATE players
SET name = 'Bowser Jr'
WHERE name = 'Bowser Jr.';

-- If names were stored with a space before the variant, normalize to match (e.g. "Bro (F)" -> "Bro(F)")
UPDATE players
SET name = 'Bro(F)'
WHERE name = 'Bro (F)';

UPDATE players
SET name = 'Bro(B)'
WHERE name = 'Bro (B)';

UPDATE players
SET name = 'Bro(H)'
WHERE name = 'Bro (H)';

UPDATE players
SET name = 'Bro(R)'
WHERE name = 'Bro (R)';
