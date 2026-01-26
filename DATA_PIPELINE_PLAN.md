# API → DB → Matchups Plan

## 🎯 Next Steps (Current Focus: Phase 2-3)

**You're here:** Phase 2 (Discovery) → Phase 3 (Mapping)

### Immediate Tasks:
1. **Inspect API response** - Check `/stats/characters/all` structure (characterId format, stat fields)
2. **Map API fields to DB columns** - Create `API_FIELD_TO_DB_COLUMN` mapping constant
3. **Build stat type splitters** - `getHittingStats()`, `getPitchingStats()`, `getFieldingStats()`
4. **Character name mapping** - Build name-to-ID resolver for match CSV data

### After Mapping:
- Phase 4: Build ingestion functions (API fetch, CSV parser, delta calculation)
- Phase 5: Build scoring functions
- Phase 8: Build admin interface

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

### 🔄 Phase 2: Discovery (IN PROGRESS)
- [x] Inspect `/stats/characters/all` response structure
- [ ] Verify characterId format and mapping
- [x] Investigate `/matches` endpoint structure
- [x] Understand CSV game data format

### 📋 Phase 3: Mapping (NEXT)
- [ ] Finalize stat field mapping (API field → DB column)
- [ ] Create `API_FIELD_TO_DB_COLUMN` constant
- [ ] Create stat type splitters: `getHittingStats()`, `getPitchingStats()`, `getFieldingStats()`
- [ ] Build character name-to-ID mapping (for match CSV)

### Phase 4: Ingestion Logic
- [ ] Build API fetch function (`/stats/characters/all`)
- [ ] Build CSV parser (match game data)
- [ ] Build name-to-ID resolver
- [ ] Build week boundary calculator (from `scheduledDate`)
- [ ] Build delta calculation: `calculateWeeklyDelta(oldStats, newStats)`
- [ ] Build upsert logic for `players` table
- [ ] Build weekly stats storage

### Phase 5: Scoring Logic
- [ ] Build stat splitter (hitting/pitching/fielding)
- [ ] Build scoring functions: `calculateHitterScore()`, `calculatePitchingScore()`, `calculateFielderPoints()`
- [ ] Store scores in `player_weekly`

### Phase 6: Roster Scoring & Locking
- [ ] Build roster scorer: `scoreRosterSnapshot()`
- [ ] Lock players after scoring

### Phase 7: Matchup Scoring
- [ ] Build matchup scorer
- [ ] Schedule weekly cron job

### Phase 8: Admin Interface
- [ ] Create admin page/route
- [ ] Add permission check
- [ ] Build manual triggers: "Fetch API", "Process Stats"
- [ ] Add week selector
- [ ] Show status/logs

### Phase 9: Integration
- [ ] Wire all components together
- [ ] Add error handling & logging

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
