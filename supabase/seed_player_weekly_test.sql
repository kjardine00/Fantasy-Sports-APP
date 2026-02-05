-- Test data for player_weekly (week 1). ~1/4 of player_ids, stat values 1-10.
-- Run in Supabase SQL editor or: psql <connection> -f seed_player_weekly_test.sql

INSERT INTO player_weekly (
  player_id,
  week_number,
  singles,
  doubles,
  triples,
  homeruns,
  runsbattedin,
  walks,
  runs,
  steals,
  strikeouts,
  sacrificeflys,
  earnedruns,
  walksallowed,
  hitsallowed,
  strikeoutspitching,
  wins,
  outspitched,
  bigplays,
  successfulbunts,
  walkshit,
  gidp,
  battershit,
  bobbles,
  walljumps
) VALUES
  (
    'ac81aa66-91de-4b5f-abf3-00545f634033'::uuid,
    1,
    3, 1, 0, 2, 5, 4, 6, 1, 7, 0, 2, 3, 8, 9, 1, 18.0, 2, 1, 0, 0, 1, 0, 1
  ),
  (
    'ac26d786-80df-44e2-b957-cdf971cdff8f'::uuid,
    1,
    5, 2, 1, 1, 4, 6, 7, 2, 4, 1, 1, 2, 6, 10, 2, 21.0, 1, 0, 1, 1, 0, 1, 2
  ),
  (
    '3c90b9f2-bff0-4e6b-b1d4-eb3165a09e6e'::uuid,
    1,
    2, 3, 2, 3, 8, 2, 5, 3, 9, 0, 3, 4, 10, 7, 0, 15.0, 3, 2, 0, 0, 2, 2, 0
  ),
  (
    '4f436f86-805a-44f3-a309-75963564cabd'::uuid,
    1,
    6, 1, 0, 4, 10, 5, 8, 0, 5, 1, 0, 1, 4, 8, 3, 24.0, 0, 1, 1, 0, 1, 0, 3
  ),
  (
    '5ca941cc-df9d-4e82-9239-5ed96f0c3841'::uuid,
    1,
    4, 4, 1, 2, 6, 3, 4, 2, 6, 0, 2, 5, 7, 6, 1, 19.0, 2, 0, 0, 1, 0, 1, 1
  ),
  (
    'adf5df1d-4b9b-40a5-b735-c28f866815d2'::uuid,
    1,
    1, 2, 3, 1, 3, 7, 9, 4, 8, 1, 1, 3, 9, 5, 2, 20.0, 1, 2, 0, 0, 1, 2, 0
  ),
  (
    '0f555a2d-b119-46c5-abcc-a8d9457ffbff'::uuid,
    1,
    7, 0, 0, 5, 9, 1, 10, 1, 3, 0, 4, 6, 5, 4, 0, 12.0, 4, 0, 1, 1, 2, 0, 2
  ),
  (
    '7750b67e-d945-4103-8fe0-54ed632983c3'::uuid,
    1,
    2, 5, 0, 3, 7, 4, 2, 3, 10, 1, 0, 2, 3, 11, 2, 27.0, 0, 1, 0, 0, 0, 1, 1
  ),
  (
    'd9416529-77a8-4c16-b7e4-c8daf61c6e2a'::uuid,
    1,
    4, 1, 2, 2, 5, 8, 6, 0, 2, 0, 2, 4, 8, 9, 1, 18.0, 3, 1, 1, 0, 1, 1, 0
  );
