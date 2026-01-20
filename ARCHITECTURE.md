# Architecture & Planning Document

## Current State Analysis

### Implemented Pages:
- ✅ `/app/league/[shortCode]/rosters/page.tsx` - **COMPLETED:** Uses database, fetches rosters from DB
- ✅ `/app/league/[shortCode]/team/[teamId]/page.tsx` - **COMPLETED:** Has permission checks, shows edit button only for own team
- ✅ `/app/league/[shortCode]/schedule/page.tsx` - **COMPLETED:** Displays all matchups organized by week
- ✅ `/app/league/[shortCode]/schedule/[teamId]/page.tsx` - **COMPLETED:** Team-specific schedule page
- ✅ `/app/league/[shortCode]/match/[matchId]/page.tsx` - **COMPLETED:** Head-to-head matchup view
- ⚠️ `/app/league/[shortCode]/standings/page.tsx` - **PLACEHOLDER:** Page exists but not fully implemented

### Database Schema:
- `matchups` table: `id`, `league_id`, `user1_id`, `user2_id`, `user1_score`, `user2_score`, `week_number`, `winner_id`
- `trades` table: `id`, `league_id`, `from_user_id`, `to_user_id`, `player_id`, `status`, `created_at`, `completed_at`
- `rosters` table: Base roster slots
- `roster_snapshots` table: Weekly roster snapshots for scoring

## Current Page Structure

```
app/
├── league/[shortCode]/
│   ├── rosters/
│   │   └── page.tsx ✅ (Uses DB, displays all rosters)
│   ├── schedule/
│   │   ├── page.tsx ✅ (All matchups by week)
│   │   └── [teamId]/
│   │       └── page.tsx ✅ (Team-specific schedule)
│   ├── match/
│   │   └── [matchId]/  (Note: uses matchId, not matchupId)
│   │       └── page.tsx ✅ (Head-to-head matchup view)
│   ├── standings/
│   │   └── page.tsx ⚠️ (Placeholder - needs implementation)
│   └── team/
│       └── [teamId]/
│           └── page.tsx ✅ (Has permission checks)
```

## Remaining Implementation Tasks

### ✅ Completed Features
1. **Rosters Page** - Uses database, displays all league rosters
2. **Team Page** - Has permission checks, shows edit button only for own team
3. **Schedule Page** - Displays all matchups organized by week
4. **Team Schedule Page** - Shows team-specific schedule
5. **Match Page** - Head-to-head matchup view (uses `[matchId]` route parameter)

### ⚠️ Partially Implemented

### 1. Standings Page (`/app/league/[shortCode]/standings/page.tsx`)

**Status:** Page exists but is just a placeholder

**Needs:**
- Calculate standings from matchups
- Display sortable table (by wins, win%, points)
- Highlight current user's team
- Link to team pages and schedules

**Data Structure:**
```typescript
interface StandingsRow {
  rank: number;
  team: { id: string; name: string; icon: string; manager: string };
  wins: number;
  losses: number;
  draws: number;
  winPercentage: number;
  pointsFor: number;
  pointsAgainst: number;
  streak: string; // "W3" or "L2"
}
```

### ❌ Not Yet Implemented

### 2. Trade Modal Component

**Location:** `/app/components/TradeModal/TradeModal.tsx`

**Features:**
- Select players from your roster
- Select players from other team's roster
- Preview trade
- Submit trade request
- Show pending trades

**Props:**
```typescript
interface TradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  fromUserId: string; // Current user
  toUserId: string; // Trade partner
  leagueId: string;
}
```

## Services Status

### ✅ Implemented Services

### 1. MatchupsService (`/lib/services/matchups/matchups_service.ts`)
**Note:** Currently named `MatchupsService` (plural). Consider renaming to `MatchupService` (singular) for consistency.

**Implemented Methods:**
- `getMatchups(leagueId)` - Get all matchups for a league
- `getMatchupById(matchupId)` - Get single matchup
- `getMatchupDetails(matchupId)` - Get detailed matchup with team info and records
- `getScheduleData(leagueId)` - Get schedule data organized by week
- `getTeamSchedule(leagueId, userId)` - Get schedule for specific team
- `getTeamRecord(leagueId, userId)` - Calculate team W/L/D record

**Missing Methods:**
- `getStandings(leagueId)` - Needed for standings page
- `calculateMatchupScores(matchupId, weekNumber)` - Calculate scores from roster snapshots

### ❌ Not Yet Implemented

### 2. TradeService (`/lib/services/trade/trade_service.ts`)

```typescript
export class TradeService {
  // Create a trade
  static async createTrade(leagueId: string, fromUserId: string, toUserId: string, playerIds: string[]): Promise<Result<Trade>>;
  
  // Get pending trades for a user
  static async getPendingTrades(leagueId: string, userId: string): Promise<Result<Trade[]>>;
  
  // Accept/reject trade
  static async respondToTrade(tradeId: string, accept: boolean): Promise<Result<Trade>>;
}
```

## Database Queries Status

### ✅ Implemented Queries

### Matchup Queries (`/lib/database/queries/matchups_queries.ts`)
**Note:** File is named `matchups_queries.ts` (plural). Consider renaming to `matchup_queries.ts` (singular) for consistency.

**Implemented:**
- `findByLeagueId(leagueId)` - Get all matchups for a league
- `findById(matchupId)` - Get matchup by ID

**May Need:**
- `findByTeam(leagueId, userId)` - Get matchups for specific team (may be handled in service)
- `findByWeek(leagueId, weekNumber)` - Get matchups by week (may be handled in service)

### ❌ Not Yet Implemented

### Trade Queries (`/lib/database/queries/trade_queries.ts`)

```typescript
// Create trade
export async function create(trade: TradeInsert): Promise<Result<Trade>>;

// Get trades for a user
export async function findByUser(leagueId: string, userId: string): Promise<Result<Trade[]>>;

// Update trade status
export async function updateStatus(tradeId: string, status: string): Promise<Result<Trade>>;
```

## Permission & Authorization

**Pattern:**
- Use `requireAuth()` from `UserContext` in server components
- Check `user.id === targetUserId` for ownership
- Use RLS policies (already exist for matchups and trades)
- Pass `currentUserId` to client components for conditional rendering

**Team Page Permission Check:**
```typescript
const isOwner = user.id === userId;
const canEdit = isOwner;
const canTrade = !isOwner && isLeagueMember; // Can trade with other teams
```

## Implementation Priority

### ✅ Phase 1: Foundation - COMPLETED
- ✅ Create `MatchupsService` and queries
- ✅ Update rosters page to use DB
- ✅ Add permission check to team page

### ✅ Phase 2: Schedule & Match - COMPLETED
- ✅ Create schedule page (all matchups)
- ✅ Create match page (head-to-head)
- ✅ Create team schedule page

### ⚠️ Phase 3: Standings - IN PROGRESS
- ⚠️ Standings page exists but is placeholder
- ❌ Calculate records from matchups (partially done in service)
- ❌ Add sorting and filtering
- ❌ Implement `getStandings()` method in MatchupsService

### ❌ Phase 4: Trading - NOT STARTED
- ❌ Create `TradeService` and queries
- ❌ Create Trade Modal component
- ❌ Integrate trade buttons on rosters and team pages

## Component Reusability

**Shared Components:**
- ✅ `Scores` - Exists at `app/league/[shortCode]/team/[teamId]/components/Scores.tsx`
- ✅ `RosterCard` - Exists at `app/league/components/RosterCard.tsx` (used in match page)
- ✅ `ScheduleWeek` - Exists at `app/league/[shortCode]/schedule/ScheduleWeek.tsx`
- ✅ `HeadToHead` - Exists at `app/league/[shortCode]/match/[matchId]/HeadToHead.tsx`
- ⚠️ May need: `StandingsTable` component for standings page

## Data Flow Example: Matchup Page (✅ Implemented)

```
User visits /league/[shortCode]/match/[matchId]
  ↓
Server Component fetches:
  - Matchup by ID (via MatchupsService.getMatchupDetails)
  - Team 1 member + profile
  - Team 2 member + profile
  - Records for both teams
  ↓
Render MatchPage with:
  - HeadToHead component (teams, scores, week)
  - RosterCard components for each team
```

**Note:** Route uses `[matchId]` parameter, not `[matchupId]` as originally planned.

## Code Organization & Naming Standards

### Current Issues & Recommended Improvements

#### 1. Naming Inconsistencies

**Services - Singular vs Plural:**
- **Issue:** `MatchupsService` (plural) exists but should follow singular naming convention
- **Current:** `lib/services/matchups/matchups_service.ts` → `MatchupsService`
- **Recommended:** 
  - Rename to `lib/services/matchup/matchup_service.ts` → `MatchupService`
  - Rename `lib/database/queries/matchups_queries.ts` → `matchup_queries.ts`
- **Rationale:** Matches existing pattern: `DraftService`, `PlayerService`, `TeamService`, `LeagueService`
- **Note:** This is a naming consistency issue - the service is fully functional as-is

**Query Files:**
- Align query file names with service names (use singular form)
- Example: `matchups_queries.ts` → `matchup_queries.ts`

#### 2. File Naming Conventions

**Hook Files - Casing:**
- **Issue:** `UseRosterCard.ts` uses PascalCase
- **Current:** `app/league/[shortCode]/team/[teamId]/components/RosterCard/UseRosterCard.ts`
- **Recommended:** Rename to `useRosterCard.ts` (camelCase)
- **Rationale:** Matches existing hooks: `useDraftChannel.ts`, `usePickQueue.ts`, `useSettingsState.tsx`

**Server Actions - Naming Consistency:**
- **Issue:** Inconsistent suffixes - some end with `Action`, some don't
- **Current Examples:**
  - Has `Action`: `fetchLeagueSettingsAction`, `makeDraftPickAction`
  - Missing `Action`: `fetchAllDraftData`, `fetchPlayerData`, `getProfile`
- **Recommended:** Standardize all server actions to end with `Action` suffix
  - `fetchAllDraftData` → `fetchAllDraftDataAction`
  - `fetchPlayerData` → `fetchPlayerDataAction`
  - `getProfile` → `getProfileAction`

**Function Name Patterns:**
- **Issue:** `createDraftActions` (plural) vs `createLeagueAction` (singular)
- **Recommended:** Use singular form: `createDraftAction`

#### 3. Component Organization

**Root-Level Components:**
- **Issue:** Some components at root of `app/components/`:
  - `CreateALeagueCard.tsx`
  - `JoinALeagueCard.tsx`
- **Recommended:** Organize into domain folders:
  ```
  app/components/League/
    CreateLeagueCard.tsx  (also rename: remove "A")
    JoinLeagueCard.tsx
  ```

**Deep Nesting:**
- **Current:** Very deep paths like:
  ```
  app/league/[shortCode]/team/[teamId]/components/RosterCard/Drag&DropLineUp/
  ```
- **Recommendation:** 
  - Keep co-located if feature-specific
  - Move to `app/components/Roster/` if reusable across features
  - Document component organization patterns

#### 4. Directory Structure

**Services Organization:**
- **Current:** Good domain-based organization
- **Structure:**
  ```
  lib/services/
    league/
      leagues_service.ts
      members_service.ts
      settings_service.ts
    draft/
      draft_service.ts
    player/
      player_service.ts
    team/
      team_service.ts
    matchup/  (should be singular, not matchups/)
      matchup_service.ts
  ```

**Hooks Organization:**
- **Current:** Mixed - some co-located, some in `hooks/` folders
- **Recommended Standard:**
  - Page/feature-specific hooks: Co-locate with components
  - Shared hooks: Consider `app/hooks/` or `lib/hooks/` for reusable hooks

**Types Organization:**
- **Current:** Good separation in `lib/types/`
- **Suggestion:** Consider domain-based subfolders with barrel exports:
  ```
  lib/types/league/
    index.ts
    league_types.ts
    members_types.ts
    settings_types.ts
  ```

**Constants Organization:**
- **Current:** `lib/constants/assets.ts`, `lib/constants/character-data.ts`
- **Good:** Centralized constants
- **Suggestion:** Consider subfolders if it grows:
  ```
  lib/constants/
    assets/
      teams.ts
      players.ts
    game/
      character-data.ts
  ```

### Priority Recommendations

**High Priority:**
1. ✅ Rename `MatchupsService` → `MatchupService` and related files
2. ✅ Rename `UseRosterCard.ts` → `useRosterCard.ts`
3. ✅ Standardize server action naming (add `Action` suffix consistently)

**Medium Priority:**
4. ✅ Organize root-level components into domain folders
5. ✅ Standardize hook file naming (camelCase)
6. ✅ Rename `createDraftActions` → `createDraftAction`

**Low Priority:**
7. Consider flattening deeply nested component structures
8. Add barrel exports for types if needed
9. Document component organization patterns in this file

### Naming Conventions Summary

**Services:**
- Use singular form: `MatchupService`, `DraftService`, `PlayerService`
- File: `*_service.ts` (e.g., `matchup_service.ts`)

**Queries:**
- Use singular form to match services: `matchup_queries.ts`
- File: `*_queries.ts`

**Server Actions:**
- Always end with `Action` suffix: `createDraftAction`, `fetchPlayerDataAction`
- Use singular form: `createDraftAction` (not `createDraftActions`)

**Hooks:**
- Use camelCase: `useRosterCard.ts` (not `UseRosterCard.ts`)
- Prefix with `use`: `useDraftChannel`, `usePickQueue`

**Components:**
- Use PascalCase: `CreateLeagueCard.tsx`
- Organize by domain when possible: `app/components/League/`
