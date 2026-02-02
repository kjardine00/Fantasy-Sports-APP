API Plan

[] Create a csv parser
[] From the parser we need to know all of the values that should get entered into the db


Order
[] 1. Fetch Latest Entry from the player_weekly table (name pending)
[x] 2. Fetch from the api twitchassblast.com/api/data/matches
[x] 3. using the data from step 2 parse the matches using the 'scheduledDate'
[x] 4. find all the matches that are > 'scheduledDate' and get the matchId
[x] 5. using the matchId from the entries above then we need to do an api call to twitchassblast.com/api/data/matches/{matchId}
[x] 6. use the csv parser on the game1, game2, game3, from the above api call from the games: {}
[] 7. after each item is parsed then we want to enter the data into the db, 








