# API Data Ingestion Tool

Implementation plan for the dev-only UI that loads players/real teams/API matches, pulls new matches from the external API, parses game CSVs, maps rows to DB players, and submits to `api_matches` and `player_weekly`.

---

## Phase 1: Data Layer & API Types

### 1.1 Real teams ↔ API team IDs

- Doc: match API `team1Id` / `team2Id` (UUIDs) to `real_teams.api_uuid` and show `real_teams.name`.
- **Decision:** Use `real_teams.api_uuid` for lookup. The column already exists (`real_teams.api_uuid`, migration `20250211000000_add_real_teams_api_uuid.sql`). Look up by `api_uuid` to get `real_teams.id`, `real_teams.name`, etc. API match payloads store team UUIDs; we resolve them via `real_teams.api_uuid` in the dev tool and when writing `api_matches`.

### 1.2 External API types

- Define TypeScript types for:
  - **List:** `GET mariobaseball.tv/api/data/matches` (array of items with at least `matchId`, `scheduledDate`, `team1Id`, `team2Id`).
  - **Detail:** `GET mariobaseball.tv/api/data/matches/{matchId}` (match object + `games`: e.g. `game1`, `game2`, `game3` as CSV strings or similar).
- **Done:** Types live in `app/dev/components/types.ts`. `ApiMatchListEntry` / `ApiMatchListResponse` reuse `Match` from `app/api/matches/requests/matches.ts`. `ApiMatchDetailResponse` reuses `MatchWithGames` from `app/api/matches/requests/matches-matchId.ts` (match + `games`: `Record<string, string>`). `DevPlayer` is defined there for dropdowns (`id`, `name`, `team`, optional `nickname`). Dev UI and ingest API use these same shapes.

### 1.3 DB usage

- **api_matches:** Table and queries added. Migration `20250215000000_create_api_matches.sql` creates `api_matches` (match_uuid PK, team1_id, team2_id, created_at). `api_matches_queries.ts`: `findAllMatchUuidsWithServiceRole()` returns stored match UUIDs; `upsertManyWithServiceRole(rows)` upserts by match_uuid. team1_id/team2_id store API team UUIDs as given (resolve to names via real_teams.api_uuid per 1.1).
- **player_weekly:** `player_weekly_queries.ts` – use `upsertManyWithServiceRole` when unique on (player_id, week_number) exists, or `insertManyWithServiceRole` (current: unique was dropped). CSV → DB column mapping and sum-per-player across games is in `lib/services/player/player_weekly_service.ts` (e.g. Singles → singles, RBI → runsbattedin). See Phase 6.3 for explicit stat mapping.
- **players:** Use existing players query/list (e.g. `/api/dev/players` or direct query from `players_queries`) so dropdowns get `id`, `name`, `team`, and optionally `nickname` for display.

---

## Phase 2: On-Mount Data Loading

### 2.1 Initial state

- **State variables:**
  - `players` – list from DB (e.g. `DevPlayer[]` plus `nickname` if needed).
  - `realTeams` – list from `real_teams` (include field used for API team lookup: `id` and/or `api_uuid`).
  - `apiMatches` – list of stored matches (e.g. `match_uuid[]` or minimal row objects) from `api_matches`.

### 2.2 Fetch on mount

- **Players:** Keep using `/api/dev/players` (or a server action) and store in `players`.
- **Real teams:** Add `/api/dev/real-teams` (or equivalent) that returns `real_teams` rows; store in `realTeams`.
- **API matches:** Use `findAllMatchUuidsWithServiceRole` (or a route that calls it) and set `apiMatches` so “Pull matches” can filter by `matchId`.

Ensure one place (e.g. dev page or a small data hook) runs these three loads on mount and sets the three state variables.

---

## Phase 3: “Pull Matches from API” Flow

### 3.1 Button and loading state

- Add a “Pull matches from API” button and `loadingMatches` / `matchesError` (and optionally `matchesResponse`).

### 3.2 Fetch list and filter

- On click:
  1. `GET mariobaseball.tv/api/data/matches` (or your Next.js proxy route) → store raw response as `matchesResponse`.
  2. Filter: keep only items whose `matchId` is **not** in `apiMatches` (existing `match_uuid`s).
  3. Optionally store filtered list in state for the table (e.g. `newMatches`).

### 3.3 Fetch detail per new match

- For each filtered match, sequentially:
  - `GET mariobaseball.tv/api/data/matches/{matchId}`.
  - Collect results into an array (e.g. `matchDetailResponse[]`).
- Use a single “detail” state (e.g. `matchDetailResponse`) that holds this array; show loading/error per match or globally.

### 3.4 Table

- Render a table from `matchDetailResponse` with columns:
  - **matchId**
  - **team1** – resolve `team1Id` via `realTeams` (by `api_uuid` or `id` per 1.1) and show `real_teams.name`.
  - **team2** – same for `team2Id`.
  - **scheduledDate**
  - **View Games** – button per row that sets “selected match” and opens the Games view (Phase 4).

Wire “View Games” to the same match detail and `matchId` you’ll use for “View Games” and “Submit Games” (so one source of truth for selected match and its detail).

---

## Phase 4: “View Games” Flow

### 4.1 Entry

- “View Games” sets selected match (e.g. `selectedMatchId`) and optionally stores that match’s detail in `matchDetail` (or reuses `matchDetailResponse[selectedMatchId]`).

### 4.2 Parse games CSV

- From match detail, read `games.game1`, `games.game2`, `games.game3` (or equivalent keys).
- Use **csv-parser** (or an equivalent lib) to parse each CSV string into an array of row objects (e.g. `Record<string, string | number>[]`).
- Store in `currentParsedGames`: e.g. `Record<string, Record<string, string | number>[]>` keyed by `game1` / `game2` / `game3`.

### 4.3 UI: Tabs and table per game

- One card with tabs: one tab per game (game1, game2, game3).
- Per game tab, render a table with columns:
  - **Character Name**
  - **Team Name**
  - **Player (dropdown)** – options from `players`; display format: `{nickname} - {name} - {team}` (add `nickname` to API/type if missing).

### 4.4 Row → player mapping

- **State:** e.g. `rowToPlayerMap: Record<string, string>` where key is something like `matchId|gameKey|rowIndex` and value is `players.id`.
- On dropdown change for a row, update `rowToPlayerMap`. If the same character/team appears in the next game(s), **auto-fill** the same player for those rows (same key pattern or by matching Character Name + Team Name across games).
- **Submit button:** Disable until every row in `currentParsedGames` (all three games) has a selected player in `rowToPlayerMap`; then enable “Submit Games”.

---

## Phase 5: “Submit Games” Flow

### 5.1 Inputs

- Use selected match’s `matchId`, `team1Id`, `team2Id`, and `currentParsedGames` + `rowToPlayerMap`. Get `scheduledDate` (and week if needed) from match detail.

### 5.2 Insert into `api_matches`

- Build rows: `match_uuid = matchId`, `team1_id = team1Id`, `team2_id = team2Id` (or map to `real_teams.id`/`api_uuid` per 1.1 if you store internal IDs).
- Call `upsertManyWithServiceRole([row])` (or existing api_matches upsert) so the match is recorded.

### 5.3 Aggregate stats and insert `player_weekly`

- **Per player** that appears in `rowToPlayerMap`:
  - Collect all rows (across game1, game2, game3) that map to that `player_id`.
  - For each stat column (e.g. singles, doubles, homeruns, runs, …), **sum** the numeric values from those rows.
  - Map summed fields to `player_weekly` columns (e.g. singles → `singles`, etc.). Omit or default fields that aren’t in the CSV (e.g. `id`, `created_at`, `updated_at`, `total_points` if computed elsewhere).
- **Week:** Use a chosen week number (e.g. from `scheduledDate` or a week selector in the UI; you already have `selectedWeek` in dev page).
- Call `upsertManyWithServiceRole(playerWeeklies)` (or `insertManyWithServiceRole`) with one row per player for that week.

### 5.4 UI feedback

- On success: show “Submitted” (e.g. count of `api_matches` + `player_weekly` rows), clear or reset the Games view if desired, and optionally refresh `apiMatches` so this match is no longer “new”.
- On error: show message and keep form state so the user can fix and retry.

---

## Phase 6: Technical Details

### 6.1 API proxy (optional)

- If the front end cannot call `mariobaseball.tv` directly (CORS/credentials), add Next.js API routes, e.g.:
  - `GET /api/dev/matches` → proxies `mariobaseball.tv/api/data/matches`.
  - `GET /api/dev/matches/[matchId]` → proxies `mariobaseball.tv/api/data/matches/{matchId}`.

### 6.2 csv-parser

- Add a CSV parsing library (e.g. `csv-parse` or similar) and use it only for the `games` strings; keep parsing in the same place you build `currentParsedGames` (e.g. in the “View Games” handler or a small helper).

### 6.3 Stat column mapping

- Create an explicit mapping from CSV column names to `player_weekly` columns (e.g. `singles`, `doubles`, `triples`, `homeruns`, `runs`, `runsbattedin`, `steals`, `strikeouts`, etc.). Handle renames and defaults so inserts always match `PlayerWeeklyInsert`.

### 6.4 Existing dev UI

- Your `app/dev/page.tsx` already has players, match detail, `rowToPlayerMap`, ingest API call, and week selection. Treat the plan above as the “full spec” and refactor the existing dev page to match it (e.g. add real teams + api matches on mount, “Pull matches” → table → “View Games” → parsed games + dropdowns → “Submit Games” using the same ingest API and DB layer).

---

## Suggested Order of Work

1. **Data & types:** Resolve real_teams ↔ API IDs (1.1), add API types (1.2), confirm DB usage (1.3).
2. **Mount:** Implement real-teams and api_matches loading and state (2.1–2.2).
3. **Pull matches:** Button, fetch list, filter by `apiMatches`, fetch details, table with team names and “View Games” (3.1–3.4).
4. **View Games:** Parse games with csv-parser, tabs + tables, dropdowns, `rowToPlayerMap`, auto-fill same player across games, enable Submit when complete (4.1–4.4).
5. **Submit:** Insert `api_matches`, aggregate stats per player, build `player_weekly` rows, call upsert/insert, then success/error handling (5.1–5.4).
6. **Polish:** API proxy if needed, centralize stat mapping, and align existing dev page with this flow (6.1–6.4).



TODO:

Sort matches by date
Cleanup each component


DATA we have from db
real_teams
players
api_matches

DATA we have from api
/data/api/matches
  -matchid
  -scheduledDate
  -team1Id
  -team2Id
/data/api/matches/{matchId}
  -matchid
  -scheduledDate
  -team1Id
  -team2Id
  -games[0]


player selector
filter by where team1Id or team2Id from /data/api/matches/{matchId} === players