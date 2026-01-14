# Backend Refactoring Opportunities

## Database Denormalization & Column Additions

### High Priority

**1. Leagues: Flatten JSONB settings to columns**
- **Current:** `settings` JSONB column with nested object
- **Add columns:** `number_of_teams`, `roster_size`, `total_starting_players`, `allow_duplicate_picks`, `number_of_duplicate_picks`, `use_chemistry`, `chemistry_multiplier`, `use_big_plays`, `big_plays_multiplier`
- **Impact:** Eliminates JSON parsing, enables direct queries/filtering

**2. Leagues: Add member_count computed column**
- **Current:** Counts members in JS via separate query
- **Add:** `member_count INTEGER` with trigger to auto-update
- **Impact:** Eliminates 2 queries + JS aggregation in `findPublicLeagues()`

**3. Players: Denormalize character stats**
- **Current:** Looks up from `character-data.ts` constant file
- **Add columns:** `batting_stat_bar`, `pitching_stat_bar`, `fielding_stat_bar`, `running_stat_bar`, `character_class`, `chemistry_table_id`
- **Impact:** Removes constant file lookup, enables direct queries

**4. Players: Add character_icon_path column**
- **Current:** Looks up from `assets.ts` constant file
- **Add:** `character_icon_path TEXT`
- **Impact:** Removes constant file lookup

**5. Real Teams: Add jersey_icon_path column**
- **Current:** Looks up from `assets.ts` constant file
- **Add:** `jersey_icon_path TEXT`
- **Impact:** Removes constant file lookup

### Medium Priority

**6. Leagues: Add is_full computed column**
- **Current:** Calculates `member_count >= numberOfTeams` in JS
- **Add:** `is_full BOOLEAN GENERATED ALWAYS AS (member_count >= number_of_teams) STORED`
- **Impact:** Simplifies filtering logic

**7. Team Weekly Stats: Create aggregation table**
- **Current:** Sums `player_points` in JS per week
- **Add:** `team_weekly_stats` table with `total_points` per league/user/week
- **Impact:** Eliminates SUM aggregation in application code

**8. Leagues: Add draft_status column**
- **Current:** Queries `drafts` table separately for status
- **Add:** `draft_status TEXT` ('not_started', 'in_progress', 'completed')
- **Impact:** Removes need to join with drafts table

### Lower Priority

**9. Players: Denormalize team_name**
- **Current:** Joins to `real_teams` for name
- **Add:** `team_name TEXT` with trigger
- **Impact:** Reduces joins for simple displays

**10. Draft Picks: Denormalize player_name**
- **Current:** Joins to `players` for name
- **Add:** `player_name TEXT` with trigger
- **Impact:** Faster draft history queries

**11. League Members: Denormalize manager_name**
- **Current:** Fetches profiles separately (N+1)
- **Add:** `manager_name TEXT` with trigger
- **Impact:** Eliminates N+1 query problem

---

## Query Optimization with Joins

### High Priority

**12. PlayerService.getEnrichedPlayers()**
- **Current:** 2 queries (players → teams) + JS join
- **Refactor:** Single query with `players → real_teams` join
- **Impact:** 2 queries → 1 query, ~50% faster

**13. TeamService.getRosterForWeek()**
- **Current:** Fetches roster → enriches separately
- **Refactor:** Join `roster_snapshots → players → real_teams`
- **Impact:** 2-3 queries → 1 query

**14. MembersService.getMembersTable()**
- **Current:** N+1 query (fetches profiles per member)
- **Refactor:** Join `leagues_members → profiles` in initial query
- **Impact:** N+1 → 1 query

### Medium Priority

**15. DraftService.getDraftablePlayersEnriched()**
- **Current:** 3 queries (all players → draft picks → filter → enrich)
- **Refactor:** Single query with subquery/join to exclude drafted, join teams
- **Impact:** 3 queries → 1 query

**16. TeamService.getAllRostersByWeek()**
- **Current:** Multiple queries + JS transforms
- **Refactor:** Join snapshots with players and teams
- **Impact:** Multiple queries → optimized batch

**17. roster_queries.findTeamByLeagueIdAndUserId()**
- **Current:** Fetches rosters only
- **Refactor:** Join with `players` and `real_teams`
- **Impact:** Enables single-query roster fetching

**18. Draft Picks: Extend existing join**
- **Current:** `findManyWithPlayers` joins players only
- **Refactor:** Also join `real_teams` for complete player info
- **Impact:** Adds team data in same query

**19. Draft Queue: Extend existing join**
- **Current:** `findByUserWithPlayers` joins players only
- **Refactor:** Also join `real_teams`
- **Impact:** Consolidates with `findByUser`, adds team data

### Lower Priority

**20. Roster Snapshots: Add player/team joins**
- **Current:** `findByTeam` fetches snapshots only
- **Refactor:** Join with `players` and `real_teams`
- **Impact:** Useful for bulk roster operations

**21. Draft Picks: Add full data join**
- **Current:** `find` fetches picks only
- **Refactor:** Join with `players`, `real_teams`, `profiles` (for user names)
- **Impact:** Complete draft pick data in one query

**22. Trades: Add player/user joins**
- **Current:** Likely fetches trades separately
- **Refactor:** Join with `players`, `profiles` (for user names)
- **Impact:** Complete trade data with player and user info

---

## Implementation Notes

- **Migration Strategy:** Add columns as nullable → backfill data → add triggers → update code → remove old lookups
- **Triggers:** Use triggers to keep denormalized data in sync with source tables
- **Backfill:** Script to populate new columns from existing data sources
- **Testing:** Verify data consistency after each migration phase
