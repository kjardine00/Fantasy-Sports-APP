Base
twitchassblast.com/api/data

Teams & Stats

GET /teams-stats
Query: division (int), ownerName (string), teamName (string), limit (int), offset (int)

GET /teams-stats/{id}
Path: id (teamId)

GET /teams
Query: division (int), ownerName (string), limit (int), offset (int)

GET /teams_w_characters
Query: division (int), ownerName (string), limit (int), offset (int)

GET /teams/{id}
Path: id (teamId)

GET /teams/{id}/characters
Path: id (teamId)

Trades
GET /teams/trades
Query: status (string), visibility (string), limit (int), offset (int)

GET /teams/trades/{id}
Path: id (tradeId)

Characters & Stats
GET /stats/characters/all
Query: nameContains (string), benched (bool), statName (string), statGte Stat greater than or equal to this value (number), statLte Stat lesser than or equal to this number (number), limit (int), offset (int)

GET /stats/characters/{characterId}
Path: characterId (int), statName (string), statGte Stat greater than or equal to this value (number), statLte Stat lesser than or equal to this number (number)

GET /stats/characters/by-team
Query: teamName (string)

GET /stats/characters/by-team/{teamName}/{characterId}
Path: teamName (string), characterId (int)

Team Character Stats (by team name)
GET /teams/name/{teamName}/characters/stats
Path: teamName (string)

GET /teams/name/{teamName}/characters/{characterId}/stats
Path: teamName (string), characterId (int)

GET /matches

GET /matches/{matchId}
Path: matchId (UUID produced can be got from the list of matches from the /matches endpoint)