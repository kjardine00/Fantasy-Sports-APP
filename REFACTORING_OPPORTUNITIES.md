# Backend Refactoring Opportunities

## Database Denormalization & Column Additions

**3. Players: Denormalize character stats**
- **Current:** Looks up from `character-data.ts` constant file
- **Add columns:** `batting_stat_bar`, `pitching_stat_bar`, `fielding_stat_bar`, `running_stat_bar`, `character_class`, `chemistry_table_id`
- **Impact:** Removes constant file lookup, enables direct queries
- **Status:** ⏳ Not Started

### Medium Priority

**7. Team Weekly Stats: Create aggregation table**
- **Current:** Sums `player_points` in JS per week
- **Add:** `team_weekly_stats` table with `total_points` per league/user/week
- **Impact:** Eliminates SUM aggregation in application code
- **Status:** ⏳ Not Started

### Lower Priority

**9. Players: Denormalize team_name**
- **Current:** Joins to `real_teams` for name
- **Add:** `team_name TEXT` with trigger
- **Impact:** Reduces joins for simple displays
- **Status:** ⏳ Not Started

**10. Draft Picks: Denormalize player_name**
- **Current:** Joins to `players` for name
- **Add:** `player_name TEXT` with trigger
- **Impact:** Faster draft history queries
- **Status:** ⏳ Not Started

---

## Query Optimization with Joins

### High Priority

**13. TeamService.getRosterForWeek()** ⚠️ **PARTIALLY COMPLETED**
- **Current:** Fetches roster → enriches separately
- **Refactor:** Join `roster_snapshots → players → real_teams`
- **Impact:** 2-3 queries → 1 query
- **Status:** ⚠️ **PARTIALLY COMPLETED** - New method `getEnrichedRosterForWeek()` uses optimized join query via `findByTeamAndWeekWithPlayersAndTeams()`
- **Note:** `getRosterForWeek()` still uses separate queries (optimized with `Promise.all`), but `getEnrichedRosterForWeek()` provides the optimized version with full joins

### Medium Priority

**15. DraftService.getDraftablePlayersEnriched()**
- **Current:** 3 queries (all players → draft picks → filter → enrich)
- **Refactor:** Single query with subquery/join to exclude drafted, join teams
- **Impact:** 3 queries → 1 query
- **Status:** ⏳ Not Started - Still uses 3 separate queries: `findAllPlayers()` → `findDraftPicks()` → filter in JS → `PlayerService.getEnrichedPlayers()`

**16. TeamService.getAllRostersByWeek()**
- **Current:** Multiple queries + JS transforms
- **Refactor:** Join snapshots with players and teams
- **Impact:** Multiple queries → optimized batch
- **Status:** ⏳ Not Started - Still uses `findTeamByLeagueIdAndUserId()` and `findRosterSnapshotsByTeam()` separately

**17. roster_queries.findTeamByLeagueIdAndUserId()**
- **Current:** Fetches rosters only
- **Refactor:** Join with `players` and `real_teams`
- **Impact:** Enables single-query roster fetching
- **Status:** ⏳ Not Started - Still fetches rosters only without joins

**18. Draft Picks: Extend existing join**
- **Current:** `findManyWithPlayers` joins players only
- **Refactor:** Also join `real_teams` for complete player info
- **Impact:** Adds team data in same query
- **Status:** ⏳ Not Started - `findManyWithPlayers()` in `draft_picks_queries.ts` only joins `players`, not `real_teams`

**19. Draft Queue: Extend existing join**
- **Current:** `findByUserWithPlayers` joins players only
- **Refactor:** Also join `real_teams`
- **Impact:** Consolidates with `findByUser`, adds team data
- **Status:** ⏳ Not Started - `findByUserWithPlayers()` in `draft_queue_queries.ts` only joins `players`, not `real_teams`

### Lower Priority

**20. Roster Snapshots: Add player/team joins**
- **Current:** `findByTeam` fetches snapshots only
- **Refactor:** Join with `players` and `real_teams`
- **Impact:** Useful for bulk roster operations
- **Status:** ⏳ Not Started

**21. Draft Picks: Add full data join**
- **Current:** `find` fetches picks only
- **Refactor:** Join with `players`, `real_teams`, `profiles` (for user names)
- **Impact:** Complete draft pick data in one query
- **Status:** ⏳ Not Started

**22. Trades: Add player/user joins**
- **Current:** Likely fetches trades separately
- **Refactor:** Join with `players`, `profiles` (for user names)
- **Impact:** Complete trade data with player and user info
- **Status:** ⏳ Not Started

---

## Summary

### Partially Completed ⚠️
- **Item #13:** TeamService.getRosterForWeek() - New optimized method `getEnrichedRosterForWeek()` exists, but original method still uses separate queries

### Not Started ⏳
- All other items remain as opportunities for future optimization

---

## Implementation Notes

- **Migration Strategy:** Add columns as nullable → backfill data → add triggers → update code → remove old lookups
- **Triggers:** Use triggers to keep denormalized data in sync with source tables
- **Backfill:** Script to populate new columns from existing data sources
- **Testing:** Verify data consistency after each migration phase
