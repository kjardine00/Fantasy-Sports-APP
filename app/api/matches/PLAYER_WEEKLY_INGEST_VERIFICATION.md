# player_weekly ingest from parsed-match-games API

## Player lookup

- **API:** `Character Name` + `Team` (e.g. `"Wario-1"`, `"Lig"`).
- **DB:** `players.name` + `players.team` (both strings).
- **FK:** We resolve `(Character Name, Team)` → `players.id` and use that as `player_weekly.player_id`.

**Requirement:** `players` must have rows with `name` and `team` matching the API (e.g. `name = "Wario-1"`, `team = "Lig"`). If the DB uses different character names or team codes, you’ll need a mapping layer or to normalize the API values to match `players`.

---

## Field mapping: parsed-match-games → player_weekly

Stats are summed across all games in the match (game1, game2, game3, …), then one row per (player, week) is inserted.

| API key (parsed-match-games) | player_weekly column |
|------------------------------|----------------------|
| Character Name               | _(lookup only → players.name)_ |
| Team                         | _(lookup only → players.team)_ |
| Singles                      | `singles` |
| Doubles                      | `doubles` |
| Triples                      | `triples` |
| Homeruns                     | `homeruns` |
| Walks (4 Balls)              | `walks` |
| Walks (Hit)                  | `walkshit` |
| RBI                          | `runsbattedin` |
| Runs                         | `runs` |
| Successful Bunts            | `successfulbunts` |
| Sac Flys                     | `sacrificeflys` |
| Strikeouts                   | `strikeouts` |
| GIDP                         | `gidp` |
| Bases Stolen                 | `steals` |
| Big Plays                    | `bigplays` |
| Bobbles                      | `bobbles` |
| Wall Jumps                   | `walljumps` |
| Earned Runs                  | `earnedruns` |
| Batters Walked               | `walksallowed` |
| Batters Hit                  | `battershit` |
| Hits Allowed                 | `hitsallowed` |
| Outs Pitched                 | `outspitched` |
| Strikeouts Pitched           | `strikeoutspitching` |
| Win                          | `wins` |

**Not stored in player_weekly:** At Bats, Hits, Star Hits, Batting/Fielding Hand, Roster Loc, Batters Faced, Pitches Thrown, Runs Allowed, HRs Allowed, Star Pitches Thrown. (Score columns `hitter_score`, `pitching_score`, `fielder_points`, `total_points` are computed by DB trigger.)

---

## Verification

- All stat fields in the API response have a corresponding `player_weekly` column.
- Player identity is determined by `(Character Name, Team)` → `players.name` + `players.team` → `players.id` for `player_weekly.player_id`.
- Ensure `players` is populated with the same character names and team values as the API (or add a mapping step).
