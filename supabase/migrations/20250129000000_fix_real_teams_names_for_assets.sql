-- Fix real_teams.name values so they match lib/constants/real-team-assets.ts keys.
-- Team names are used for logo/icon lookup; keys are case- and spelling-sensitive.
-- Source of team_name in app: real_teams.name (joined via players.team_id).

UPDATE real_teams SET name = 'CJYA Monkeys' WHERE name = 'CJYA monkeys';
-- Golf Rules: keep as "Golf Rules" (asset keys in real-team-assets.ts match this name)
UPDATE real_teams SET name = 'Wishlist Curiousity BC' WHERE name = 'Wishlist Curiousity';
