# Unused Functions in lib Folder

This document lists all functions in the `lib` folder that are currently not being used anywhere in the codebase.

## Summary
- Total unused functions found: **17**
- **REMOVED**: **3 functions** (marked as "Safe to remove")
- Remaining unused functions: **14**

---

## lib/contexts/UserContext.tsx

1. ~~**`getAuthUser()`**~~ ✅ **REMOVED**
   - ~~Exported but never imported or used~~
   - ~~Returns the user from `getCurrentUser()`~~
   - **Status**: Function not found in current file (may have been removed previously)

2. ~~**`getAuthProfile()`**~~ ✅ **REMOVED**
   - ~~Exported but never imported or used~~
   - ~~Returns the profile from `getCurrentUser()`~~
   - **Status**: Function not found in current file (may have been removed previously)

---

## lib/database/queries/draft_picks_queries.ts

3. **`findByUser(draftId: string, userId: string)`** (line 58)
   - Exported but never imported or used
   - Finds draft picks for a specific user in a draft

---

## lib/database/queries/draft_queue_queries.ts

4. **`removeById(queueId: string)`** (line 77)
   - Exported but never imported or used
   - Removes a queue item by its ID

5. **`removePlayerFromAllQueues(draftId: string, playerId: string)`** (line 103)
   - Exported but never imported or used
   - Uses Supabase edge function to remove player from all queues
   - Note: There's a similar function `removePlayerFromAll` that does the same thing directly

6. **`clearByUser(draftId: string, userId: string)`** (line 137)
   - Exported but never imported or used
   - Clears all queue items for a specific user in a draft

7. **`removePlayerFromAll(draftId: string, playerId: string)`** (line 148)
   - Exported but never imported or used
   - Direct database deletion to remove player from all queues
   - Note: Similar to `removePlayerFromAllQueues` but uses direct DB query instead of edge function

---

## lib/database/queries/invite_queries.ts

8. **`findByLeagueId(leagueId: string)`** (line 23)
   - Exported but never imported or used
   - Finds all invites for a league

9. **`deleteById(inviteId: string)`** (line 121)
   - Exported but never imported or used
   - Deletes an invite by ID

---

## lib/database/queries/league_queries.tsx

10. **`existsById(leagueId: string)`** (line 174)
    - Exported but never imported or used
    - Checks if a league exists by ID

11. **`deleteById(leagueId: string)`** (line 156)
    - Exported but never imported or used
    - Deletes a league by ID

---

## lib/database/queries/leagues_members_queries.ts

12. ~~**`count(leagueId: string)`**~~ ✅ **REMOVED**
    - ~~Exported but never imported or used~~
    - ~~Counts the number of members in a league~~
    - ~~Note: There's a similar function `countTeams` that is used~~
    - **Status**: Removed - use `countTeams()` instead

13. ~~**`add(leagueId: string, userId: string, role: string = "member")`**~~ ✅ **REMOVED**
    - ~~Exported but never imported or used~~
    - ~~Adds a member to a league~~
    - ~~Note: There's a `create()` function that is used instead~~
    - **Status**: Removed - use `create()` instead

---

## lib/services/player_service.ts

14. ~~**`getEnrichedPlayer(playerId: string)`**~~ ✅ **REMOVED**
    - ~~Exported but never imported or used~~
    - ~~Gets enriched data for a single player~~
    - ~~Note: The plural version `getEnrichedPlayers()` is used instead~~
    - **Status**: Removed - use `getEnrichedPlayers()` instead

---

## lib/services/draft/draft_service.ts

15. **`getNextAvailableFromQueue(draftId: string, userId: string)`** (line 416)
    - Private static method, never called
    - Gets the next available player from user's queue that hasn't been drafted

---

## lib/services/email/resend.ts

16. **`sendInviteReminder(...)`** (line 89)
    - Exported but never imported or used
    - Sends a reminder email for league invites

---

## lib/database/functions/remove_draft_queue.ts

17. **Entire file is empty**
    - File exists but contains no code
    - Referenced by `removePlayerFromAllQueues` but the function itself is unused

---

## Notes

- Some functions may be intentionally kept for future use or API completeness
- Functions marked as "NOT IMPLEMENTED" in comments are intentionally incomplete
- The `leagues_queries_dep.ts` file contains commented-out code (deprecated), which is not counted as unused
- `player_slots_queries.ts` and `trades_queries.ts` are empty files but may be placeholders for future features
- `TeamService` class in `team_service.ts` is empty but may be a placeholder

---

## Removed Functions ✅

The following functions have been **removed** from the codebase:

1. ✅ `count()` from `lib/database/queries/leagues_members_queries.ts` - replaced by `countTeams()`
2. ✅ `add()` from `lib/database/queries/leagues_members_queries.ts` - replaced by `create()`
3. ✅ `getEnrichedPlayer()` from `lib/services/player_service.ts` - replaced by `getEnrichedPlayers()`

**Note**: `getAuthUser()` and `getAuthProfile()` were not found in the current codebase (may have been removed previously).

---

## Recommendations

1. ~~**Safe to remove**: Functions that have clear alternatives already in use~~ ✅ **COMPLETED**
   - ~~`getAuthUser()` / `getAuthProfile()` - use `getCurrentUser()` or `requireAuth()` instead~~ (not found in codebase)
   - ~~`count()` in leagues_members_queries - use `countTeams()` instead~~ ✅ **REMOVED**
   - ~~`add()` in leagues_members_queries - use `create()` instead~~ ✅ **REMOVED**
   - ~~`getEnrichedPlayer()` - use `getEnrichedPlayers()` instead~~ ✅ **REMOVED**

2. **Review before removing**: Functions that might be needed for future features
   - `deleteById()` functions (league, invite)
   - `existsById()` for leagues
   - `clearByUser()` for draft queues
   - `sendInviteReminder()` for email functionality

3. **Consider consolidating**: Duplicate functionality
   - `removePlayerFromAllQueues()` vs `removePlayerFromAll()` - both do the same thing, one uses edge function, one uses direct query

