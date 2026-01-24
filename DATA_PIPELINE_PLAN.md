# API → DB → Matchups Plan

## Critical Constraints
- **API stats are cumulative** over time period (not per-game/per-week)
- **Schedule**: 6 weeks regular season + 1 floating week
- **Weekly structure**: Each team plays two 3-game series per week
- **Cron limitation**: Can only run every 24hrs (insufficient for same-day multiple series)
- **Challenge**: Calculate week-over-week deltas for fair scoring

## Process Flow (End-to-End)

### 1. IRL Game → API Data Available
```
IRL Series Played → Statfile Manually Submitted → API Can Fetch Data
```
- Statfile submission is manual (not automated)
- Once submitted, API has cumulative stats available
- Timing: Can happen multiple times per day (e.g., 2 three-game series in one day)

### 2. API Ingestion (Manual Trigger Required)
```
Admin Triggers "Fetch from API" → Get Cumulative Stats → Store in `players` table
```
- **Why manual**: Cron limited to 24hrs, but teams can play 2 series in one day
- Fetch latest cumulative stats from API
- Store cumulative stats in `players` table (overwrites previous cumulative values)

### 3. Weekly Delta Calculation
```
Before storing new cumulative stats:
1. Get previous cumulative stats from `players` table
2. Calculate delta: new_stats - old_stats = weekly_delta
3. Store weekly_delta in `player_weekly` table (week_number, player_id)
```
- **Critical**: Must calculate delta BEFORE updating `players` table with new cumulative stats
- Delta represents stats earned during that specific week
- Store in `player_weekly` table with `week_number` and `player_id`

### 4. Scoring Calculation
```
For each player in player_weekly:
1. Split stats by type: hitting, pitching, fielding
2. Apply scoring rules to each stat type
3. Calculate: hitter_score, pitching_score, fielder_points
4. Store scores in player_weekly table
```
- Stats must be split correctly:
  - **Hitting**: singles, doubles, triples, homeRuns, RBI, runs, walks, strikeouts, etc.
  - **Pitching**: earnedRuns, strikeoutsPitching, walksAllowed, hitsAllowed, wins, outsPitched
  - **Fielding**: bigPlays, bobbles, wallJumps
- Apply scoring rules from `lib/constants/scoring-rules.ts`
- Store calculated scores in `player_weekly` table

### 5. Roster Scoring & Locking
```
For each league_member's roster_snapshot (week_number):
1. Get all players in roster_snapshot (active players for that week)
2. Sum their scores from player_weekly:
   - Total hitter_score from active hitters
   - Total pitching_score from active pitchers
   - Total fielder_points from active fielders
3. Lock players in roster_snapshot (set locked = true)
```
- Only score players that are in `roster_snapshots` for that week
- Players must be in active slots (not benched)
- Once scored, lock the player for that week (prevents mid-week changes affecting scores)

### 6. Matchup Scoring (Weekly Cron)
```
Weekly Cron Job (end of week):
1. For each matchup in matchups table (week_number):
   - Get user1's roster_snapshot total score
   - Get user2's roster_snapshot total score
   - Update matchup: user1_score, user2_score, winner_id
2. Determine matchup outcomes
```
- Runs once per week (after all games complete)
- Totals scores from `roster_snapshots` for each team
- Updates `matchups` table with final scores
- Determines winner based on higher total score

## Database Schema Updates Needed

### `players` Table (Store Cumulative Stats)
**Current columns**: `id`, `name`, `season`, `team`, `team_id`, `updated_at`

**Schema changes**:
- **Primary key**: Change `id` to use API `characterId` (integer, not UUID)
- **Need to add** (all stat fields from API, cumulative values):
  - `singles`, `doubles`, `triples`, `homeRuns`
  - `runsBattedIn`, `walks`, `runs`, `steals`
  - `strikeOuts` (batting)
  - `sacrificeFlys`
  - `earnedRuns`, `walksAllowed`, `hitsAllowed`
  - `strikeoutsPitching`, `wins`, `inningsPitched`
  - `bigPlays`
  - `dateUpdated` (from API: `dateUpdated` field)
  - **Missing stats** (nullable for now): `successfulBunts`, `walksHit`, `gidp`, `battersHit`, `bobbles`, `wallJumps`

**Note**: 
- Store cumulative values (overwrites on each API fetch)
- Tracks 140 IRL characters and their cumulative stats

### `player_weekly` Table (Store Weekly Deltas & Scores)
**Current columns**: `id`, `player_id`, `week_number`, `stats` (JSON), `created_at`, `updated_at`

**Schema changes**:
- **Remove**: `stats` JSON column (replaced with individual columns)
- **Primary key**: `player_id` should reference `players.id` (which is now `characterId`)
- **Need to add**:
  - **Stat columns** (weekly delta values, all nullable):
    - `singles`, `doubles`, `triples`, `homeRuns`
    - `runsBattedIn`, `walks`, `runs`, `steals`
    - `strikeOuts` (batting)
    - `sacrificeFlys`
    - `earnedRuns`, `walksAllowed`, `hitsAllowed`
    - `strikeoutsPitching`, `wins`, `outsPitched`
    - `bigPlays`
    - **Missing stats** (nullable): `successfulBunts`, `walksHit`, `gidp`, `battersHit`, `bobbles`, `wallJumps`
  - **Score columns** (calculated, not nullable):
    - `hitter_score` (sum of hitting stat points)
    - `pitching_score` (sum of pitching stat points)
    - `fielder_points` (sum of fielding stat points)
    - `total_points` (hitter_score + pitching_score + fielder_points)

**Note**: Individual columns for better query performance and type safety

### `roster_snapshots` Table (Verify)
**Current columns**: `id`, `league_id`, `user_id`, `player_id`, `slot_role`, `slot_number`, `week_number`, `locked`, `locked_at`, `player_points`, `created_at`

**Verify**: 
- `locked` field exists (for locking players after scoring)
- `player_points` may need to be calculated from `player_weekly` instead of stored

## Data Flow (Detailed)

```
1. IRL Games → Statfile Submitted → API Updated
2. Admin triggers "Fetch from API" (manual, via admin interface)
3. Fetch cumulative stats from API
4. For each player:
   a. Get previous cumulative stats from `players` table
   b. Calculate delta: new_cumulative - old_cumulative = weekly_delta
   c. Store weekly_delta in `player_weekly` (week_number, player_id)
   d. Update `players` table with new cumulative stats
5. For each player in `player_weekly`:
   a. Split stats: hitting / pitching / fielding
   b. Apply scoring rules → calculate hitter_score, pitching_score, fielder_points
   c. Store scores in `player_weekly`
6. For each league_member's roster_snapshot:
   a. Get active players (slot_role != "Bench")
   b. Sum their scores from `player_weekly`
   c. Lock players (set locked = true)
7. Weekly cron (end of week):
   a. For each matchup: sum roster_snapshot scores
   b. Update matchup scores and winner
```

## Decisions Needed

### 1. Stat Storage Strategy
- [x] Store cumulative stats in `players` table (overwrites on fetch)
- [x] Store weekly deltas in `player_weekly` table
- [x] **DECIDED**: Change `player_weekly` schema to use individual stat columns (not JSON)
  - Remove `stats` JSON column
  - Add individual columns for each stat type

### 2. Week Boundary Definition
- [x] **DECIDED**: Weeks start Monday 00:00 EST
- [x] **DECIDED**: Floating week counts as week 7 (additional week, not separate system)
- [x] **DECIDED**: All week boundaries use EST timezone

### 3. API Ingestion Timing
- [x] Manual trigger via admin interface (required due to 24hr cron limitation)
- [x] **DECIDED**: Handle late/updated stats manually (human error handling)
- [x] **DECIDED**: Handle missing data manually if edge cases occur

### 4. Character/Player Mapping
- [x] **DECIDED**: Use API `characterId` as primary key `id` for both `players` and `player_weekly` tables
- [x] **DECIDED**: Character names won't change (entered once)
- [x] **DECIDED**: 
  - `players` and `player_weekly` track the 140 IRL characters and their stats
  - `rosters` and `roster_snapshots` track league members' teams and which players score in weekly matchups
  - Clear separation: IRL stats vs fantasy league rosters

### 5. Missing Stats Handling
Missing from API: Successful Bunts, Walks (Hit), GIDP, Batters Hit, Bobbles, Wall Jumps
- [x] **DECIDED**: Leave DB columns as nullable (NULL) for now
- [x] **DECIDED**: Backend work happening on website side to check if values available
- [ ] Exclude from scoring? (TBD - depends on backend findings)
- [ ] Default to 0? (TBD - depends on backend findings)

### 6. Locking Strategy
- [x] **DECIDED**: Lock player in `roster_snapshot` when player is scored for the week in someone's roster
  - Locking is per `roster_snapshot` entry, not per player globally
  - Prevents league members from changing lineup if player has already played in a series
- [x] **DECIDED**: Locking handled by `locked` boolean in DB (can be manually unlocked for corrections)
- [x] **DECIDED**: Rosters cannot be changed after locking (that's the point of locking)

## Action Items

### Phase 1: Database Schema Updates
- [x] Change `players.id` to use `characterId` (integer) as primary key
- [x] Add stat columns to `players` table (cumulative stats, including nullable missing stats)
- [x] Remove `stats` JSON column from `player_weekly` table
- [x] Add individual stat columns to `player_weekly` table (weekly deltas, all nullable)
- [x] Add score columns to `player_weekly` (hitter_score, pitching_score, fielder_points, total_points)
- [x] Update `player_weekly.player_id` foreign key to reference `players.id` (characterId)
- [TBD - NEEDS TESTING WITH DATA ] Verify `roster_snapshots.locked` field exists and works
- [x] Create migration for schema changes

### Phase 2: Discovery
- [ ] Inspect API response structure (characterId format, cumulative stats structure)
- [ ] Verify how API `characterId` maps to DB `player_id`
- [ ] Document week boundary requirements
- [ ] Note: API cannot filter by date range - must fetch all data and filter client-side

### Phase 3: Mapping
- [ ] Finalize stat field mapping (API field → DB column)
- [ ] Decide on missing stats (exclude vs default to 0)
- [ ] Create mapping constant: `API_FIELD_TO_DB_COLUMN`
- [ ] Create stat type splitter: `getHittingStats()`, `getPitchingStats()`, `getFieldingStats()`

### Phase 4: Ingestion Logic
- [ ] Build API fetch function
- [ ] Build delta calculation: `calculateWeeklyDelta(oldStats, newStats)`
- [ ] Build upsert logic for `players` table
- [ ] Build weekly stats storage: `storeWeeklyStats(playerId, weekNumber, deltaStats)`

### Phase 5: Scoring Logic
- [ ] Build stat splitter: split stats into hitting/pitching/fielding
- [ ] Build scoring function: `calculateHitterScore(stats)`, `calculatePitchingScore(stats)`, `calculateFielderPoints(stats)`
- [ ] Build total score calculator: `calculatePlayerTotalScore(hitter, pitching, fielding)`
- [ ] Store scores in `player_weekly` table
- [ ] Add validation (compare manual calculations)

### Phase 6: Roster Scoring & Locking
- [ ] Build roster scorer: `scoreRosterSnapshot(leagueId, userId, weekNumber)`
- [ ] Sum scores from `player_weekly` for active players
- [ ] Lock players after scoring: `lockRosterSnapshot(leagueId, userId, weekNumber)`
- [ ] Handle edge cases (missing stats, players not in roster)

### Phase 7: Matchup Scoring (Weekly Cron)
- [ ] Build matchup scorer: `scoreMatchup(matchupId, weekNumber)`
- [ ] Sum roster_snapshot scores for each team
- [ ] Update `matchups` table with scores and winner
- [ ] Schedule weekly cron job

### Phase 8: Admin Interface
- [ ] Create admin page/route (e.g., `/admin/stats` or `/league/[shortCode]/admin`)
- [ ] Add permission check (admin access for manual data fetching from mobile device)
- [ ] Build manual fetch trigger: "Fetch Stats from API"
- [ ] Build manual processing trigger: "Process Stats to DB" (fetch + calculate + store)
- [ ] Add week selector for targeted processing
- [ ] Show ingestion status/logs (last fetch time, record counts, errors)
- [ ] Handle floating week scenario (same-day as regular week)

### Phase 9: Integration
- [ ] Wire ingestion → DB
- [ ] Wire scoring → player_weekly
- [ ] Wire roster scoring → locking
- [ ] Wire matchup scoring → matchups table
- [ ] Wire DB → UI display
- [ ] Add error handling & logging

## Admin Interface Requirements

### Manual Triggers Needed
Since cron jobs can only run every 24hrs (insufficient for same-day multiple series), admin needs:
1. **Fetch from API**: Trigger API call to get latest cumulative stats
2. **Process Stats**: Trigger full pipeline (fetch → calculate delta → score → lock)
3. **Target by Week**: Select specific week(s) to process (critical for floating week)
4. **View Status**: See last fetch time, record counts, any errors

### Use Cases
- **Regular week**: Fetch after games complete, process for that week
- **Floating week same day**: Fetch after floating series, process separately to get correct deltas
- **Multiple series same day**: Fetch after each series, process to capture deltas correctly
- **Backfill**: Re-process a previous week if needed (note: updated stats for previous weeks not expected)
- **Debug**: Manually trigger to test ingestion logic

### UI Considerations
- Week selector (1-6 regular, 7 floating)
- Action buttons: "Fetch API", "Process Stats", "Fetch & Process All"
- Status display: last run time, success/failure, record counts
- Error display: show any failures with details
- Progress indicator: show which step is running (fetch, calculate, score, lock)

## Resolved Decisions
- ✅ Weeks numbered 1-6 regular + 7 floating (week 7)
- ✅ Week boundaries: Monday 00:00 EST
- ✅ CharacterId used as primary key for players
- ✅ Missing stats left as NULL until backend confirms availability
- ✅ Locking prevents roster changes after player is scored
- ✅ API cannot filter by date range - must fetch all data and filter client-side
- ✅ Admin access is for manual data fetching/processing from mobile device without direct DB access (e.g., trigger "Fetch Data" button from phone)
- ✅ API returning updated stats for previous weeks is not expected to happen
