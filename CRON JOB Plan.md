CRON JOB Plan

Daily
1. make the call to the API service and get the data entered into the db
2. make a call to an edge function in the db to update matches, roster_snapshots, 

Weekly
1. update weeks.week_number
2. call edge function `update-matchup-winners` with `week_number` (the week that just ended) to set `winner_id` on matchups from `user1_score` / `user2_score`