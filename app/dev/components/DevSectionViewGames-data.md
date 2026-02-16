# DevSectionViewGames — props overview

**Selection**
- `selectedMatchId` — which match is selected (null → section hidden)
- `setSelectedMatchId` — setter

**Match detail (API)**
- `selectedMatchDetail` — one match: `matchId`, `scheduledDate`, `team1Id`, `team2Id`, `games` (game1/game2/game3 = raw CSV strings)
- `realTeams` — `RealTeam[]` from DB (id, api_uuid, name). With API `team1Id`/`team2Id` only (no CSV): dropdown shows only players whose `team_id` → real_teams has `api_uuid` in {team1Id, team2Id}.
- `loadingMatchDetail`, `matchDetailError` — request state

**Parsed games**
- `currentParsedGames` — `Record<"game1"|"game2"|"game3", Array<Record<string, string|number>>>` — CSV rows per game (e.g. "Character Name", "Team", stats)

**Row → player**
- `rowToPlayerMap` — key `matchId|gameKey|rowIndex` → `players.id`
- `handleRowPlayerChange` — update map + auto-fill same Character+Team in other games
- `canSubmitGames` — true when every row has a player

**Players**
- `players` — `DevPlayer[]` (id, name, team, team_id?, nickname?) for dropdowns

**UI**
- `activeGameKey`, `setActiveGameKey` — which game tab (game1/game2/game3)
- `selectedWeek`, `setSelectedWeek` — week number 1–7 for player_weekly (Phase 5.1)
- `formatScheduledDate(iso)` — format match date for display
