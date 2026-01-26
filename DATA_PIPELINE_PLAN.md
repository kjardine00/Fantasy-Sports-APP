# API → DB → Matchups Plan

## 🎯 Next Steps (Current Focus: Phase 6-7)

**You're here:** Phase 4-5 (COMPLETE) → Phase 6 (Roster Scoring)

### Immediate Tasks:
1. **Build roster scorer** - Sum player_weekly scores for active players in rosters
2. **Lock players after scoring** - Prevent roster changes after scoring
3. **Build matchup scorer** - Sum roster scores for matchups
4. **Admin interface** - Create UI to trigger ingestion and view status

---

## Critical Constraints
- API stats are **cumulative** (not per-game/per-week) → must calculate week-over-week deltas
- Schedule: 6 weeks regular + 1 floating week (week 7)
- Manual trigger required (cron limited to 24hrs, but teams can play 2 series/day)
- Weeks start Monday 00:00 EST

## Process Flow
```
1. Admin triggers "Fetch from API" (manual)
2. Fetch cumulative stats → Store in `players` table (overwrites previous)
3. Calculate delta: new_stats - old_stats = weekly_delta
4. Store weekly_delta in `player_weekly` (week_number, player_id)
5. Calculate scores: split stats → apply scoring rules → store in `player_weekly`
6. Score rosters: sum player_weekly scores for active players → lock players
7. Weekly cron: sum roster scores → update matchups table
```

## Database Schema

### `players` Table
- Primary key: `id` = API `characterId` (integer)
- Stores cumulative stats (overwrites on each fetch)
- All stat columns added ✅

### `player_weekly` Table
- Primary key: `player_id` references `players.id` (characterId)
- Stores weekly deltas + calculated scores
- Individual stat columns (not JSON) ✅

## Action Items

### ✅ Phase 1: Database Schema Updates (COMPLETE)
- [x] Schema migrations created
- [x] Players table with all stat columns
- [x] Player_weekly table with all stat columns and score columns
- [x] Unique constraint on (player_id, week_number)
- [x] Triggers for updated_at timestamps

### ✅ Phase 2: Discovery (COMPLETE)
- [x] Inspect `/stats/characters/all` response structure
- [x] Verify characterId format and mapping
- [x] Investigate `/matches` endpoint structure
- [x] Understand CSV game data format

### ✅ Phase 3: Mapping (COMPLETE)
- [x] Finalize stat field mapping (API field → DB column)
- [x] Create `API_FIELD_TO_DB_COLUMN` constant (`lib/constants/api-field-mappings.ts`)
- [x] Create stat type splitters: `HITTING_STATS`, `PITCHING_STATS`, `FIELDING_STATS`
- [x] Build character name-to-ID mapping (handled via characterId in API)

### ✅ Phase 4: Ingestion Logic (COMPLETE)
- [x] Build API fetch function (`StatsApiClient.fetchTeamStats()`)
- [x] Build week boundary calculator (`calculateWeekNumber()`)
- [x] Build delta calculation: `calculateWeeklyDelta(oldStats, newStats)`
- [x] Build upsert logic for `players` table (with service role for RLS bypass)
- [x] Build weekly stats storage (baseline for new players, deltas for existing)
- [x] Handle data freshness checks (compare dateUpdated timestamps)
- [x] Handle new players vs existing players correctly
- [x] Test data infrastructure for local testing

### ✅ Phase 5: Scoring Logic (COMPLETE)
- [x] Build scoring calculation (PostgreSQL trigger function)
- [x] Calculate hitter_score, pitching_score, fielder_points automatically
- [x] Calculate total_points as sum of all three scores
- [x] All 23 stats from SCORING_RULES included in trigger
- [x] Trigger fires on INSERT/UPDATE of player_weekly records

### 🔄 Phase 6: Roster Scoring & Locking (NEXT)
- [ ] Build roster scorer: `scoreRosterSnapshot()` - Sum player_weekly scores for active players
    Probably make a schema changes for there to be a scored points column for easier access for matchups
- [ ] Query active roster positions (hitters, pitchers) for a given week
- [ ] Sum hitter_score for active hitters
- [ ] Sum pitching_score for active pitchers
- [ ] Sum fielder_points for all active players
- [ ] Store roster total score
- [ ] Lock players after scoring (prevent roster changes)
- [ ] Handle roster snapshots table updates

### Phase 7: Matchup Scoring
- [ ] Build matchup scorer: Sum roster scores for each matchup
- [ ] Query matchups for a given week
- [ ] Get roster scores for home and away teams
- [ ] Determine winner (higher score)
- [ ] Update matchup table with scores and winner
- [ ] Schedule weekly cron job to run matchup scoring
- [ ] Handle edge cases (ties, incomplete rosters)

### Phase 8: Admin Interface
- [ ] Create admin page/route (`/admin/stats` or similar)
- [ ] Add permission check (admin-only access)
- [ ] Build manual triggers: "Fetch from API", "Process Stats"
- [ ] Add week selector dropdown
- [ ] Show ingestion status/logs
- [ ] Display last ingestion time
- [ ] Show number of players updated/inserted
- [ ] Display any errors or warnings

### Phase 9: Integration & Polish
- [ ] Wire all components together
- [ ] Add comprehensive error handling & logging
- [ ] Add retry logic for API failures
- [ ] Add validation for data integrity
- [ ] Performance optimization (batch operations)
- [ ] Add monitoring/alerting for ingestion failures

## API Discovery Findings

### Matches API
- **GET `/matches`**: Returns match list with `scheduledDate` (for week identification)
- **GET `/matches/{matchId}`**: Returns match details with `games.game1/game2/game3` (CSV strings)
- **CSV contains**: Character Name (not characterId), per-game stats including missing stats (Bunts, GIDP, Bobbles, etc.)
- **Limitation**: Need name-to-ID mapping for CSV data
- **Future**: New API expected (single JSON, all data) - will simplify ingestion

## Resolved Decisions
- ✅ Weeks: 1-6 regular + 7 floating, boundaries Monday 00:00 EST
- ✅ CharacterId as primary key
- ✅ Missing stats left as NULL
- ✅ Manual admin triggers required
- ✅ API cannot filter by date range
