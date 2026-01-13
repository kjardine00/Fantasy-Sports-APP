# Architecture & Planning Document

## Current State Analysis

### Existing Pages:
- `/app/league/[shortCode]/rosters/page.tsx` - Uses static JSON data (`roster.json`), needs DB integration
- `/app/team/page.tsx` - Uses query params (`leagueId`, `userId`), needs permission check for edit button

### Database Schema:
- `matchups` table: `id`, `league_id`, `user1_id`, `user2_id`, `user1_score`, `user2_score`, `week_number`, `winner_id`
- `trades` table: `id`, `league_id`, `from_user_id`, `to_user_id`, `player_id`, `status`, `created_at`, `completed_at`
- `rosters` table: Base roster slots
- `roster_snapshots` table: Weekly roster snapshots for scoring

## Proposed Page Structure

```
app/
├── league/[shortCode]/
│   ├── rosters/
│   │   └── page.tsx (UPDATE: Fetch from DB, add trade button)
│   ├── schedule/
│   │   ├── page.tsx (NEW: All matchups with scores)
│   │   └── [teamId]/
│   │       └── page.tsx (NEW: Team-specific schedule)
│   ├── match/
│   │   └── [matchupId]/
│   │       └── page.tsx (NEW: Head-to-head matchup view)
│   └── standings/
│       └── page.tsx (NEW: League standings with records)
└── team/
    └── page.tsx (UPDATE: Add permission check for edit button)
```

## Implementation Plan

### 1. Update Rosters Page (`/app/league/[shortCode]/rosters/page.tsx`)

**Changes:**
- Convert from client component to server component
- Fetch rosters from database using `TeamService` and `MembersService`
- Display all league members' rosters
- Add "Trade" button on each roster card (opens trade modal)

**Data Flow:**
```typescript
// Server Component
const RostersPage = async ({ params }) => {
  const { shortCode } = await params;
  const { user } = await requireAuth();
  const league = await LeagueService.getLeagueByShortCode(shortCode);
  const allMembers = await MembersService.getAllLeagueMembers(league.id);
  const week = await TeamService.getWeek();
  
  // Fetch rosters for all members
  const rostersWithPlayers = await Promise.all(
    allMembers.map(async (member) => {
      const roster = await TeamService.getRosterForWeek(
        league.id, 
        member.user_id, 
        week.week_number
      );
      const enriched = await PlayerService.enrichRosterData(roster.data ?? []);
      return { member, roster: enriched.data ?? [] };
    })
  );
  
  return <RostersView rosters={rostersWithPlayers} currentUserId={user.id} />;
};
```

### 2. Update Team Page (`/app/team/page.tsx`)

**Changes:**
- Add permission check: Only show `EditTeamHeaderButton` if `userId === currentUser.id`
- Add "Trade" button when viewing another team's page
- Calculate and display actual W/L/D from matchups

**Permission Logic:**
```typescript
const TeamPage = async ({ searchParams }) => {
  const { user } = await requireAuth();
  const params = await searchParams;
  const userId = params.userId;
  const isOwnTeam = user.id === userId;
  
  // ... existing data fetching ...
  
  // Calculate record from matchups
  const record = await MatchupService.getTeamRecord(leagueId, userId);
  
  return (
    <PageContainer>
      <PageHeader
        title={isOwnTeam ? "Your Team" : `${member.team_name}`}
        actions={
          isOwnTeam ? (
            <EditTeamHeaderButton ... />
          ) : (
            <TradeButton fromUserId={user.id} toUserId={userId} leagueId={leagueId} />
          )
        }
      />
      <Scores wins={record.wins} losses={record.losses} draws={record.draws} />
      {/* ... rest of page ... */}
    </PageContainer>
  );
};
```

### 3. Create Schedule Page (`/app/league/[shortCode]/schedule/page.tsx`)

**Purpose:** Display all matchups for the league organized by week

**Data Structure:**
```typescript
interface ScheduleData {
  week: number;
  matchups: Array<{
    id: string;
    team1: { id: string; name: string; icon: string; score: number | null };
    team2: { id: string; name: string; icon: string; score: number | null };
    winner: string | null;
    week_number: number;
  }>;
}
```

**Components:**
- `ScheduleWeekCard` - Displays all matchups for a week
- `MatchupCard` - Individual matchup with scores
- Week selector/filter

### 4. Create Team Schedule Page (`/app/league/[shortCode]/schedule/[teamId]/page.tsx`)

**Purpose:** Show schedule for a specific team

**Features:**
- List all matchups for the team
- Show opponent, week, scores, win/loss
- Link to full matchup detail page

### 5. Create Match Page (`/app/league/[shortCode]/match/[matchupId]/page.tsx`)

**Purpose:** Head-to-head view of a matchup

**Features:**
- Side-by-side team comparison
- Roster lineups for the week
- Live/calculated scores
- Player-by-player breakdown
- Link to team pages

**Components:**
- `MatchupHeader` - Team names, scores, week info
- `TeamRosterView` - Roster for each team
- `ScoreBreakdown` - Detailed scoring breakdown

### 6. Create Standings Page (`/app/league/[shortCode]/standings/page.tsx`)

**Purpose:** League standings with records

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

**Features:**
- Sortable table (by wins, win%, points)
- Highlight current user's team
- Link to team pages and schedules

### 7. Create Trade Modal Component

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

## Services Needed

### 1. MatchupService (`/lib/services/matchup/matchup_service.ts`)

```typescript
export class MatchupService {
  // Get all matchups for a league
  static async getLeagueMatchups(leagueId: string): Promise<Result<Matchup[]>>;
  
  // Get matchups for a specific team
  static async getTeamMatchups(leagueId: string, userId: string): Promise<Result<Matchup[]>>;
  
  // Get a specific matchup with enriched data
  static async getMatchup(matchupId: string): Promise<Result<EnrichedMatchup>>;
  
  // Calculate team record (W/L/D)
  static async getTeamRecord(leagueId: string, userId: string): Promise<Result<{ wins: number; losses: number; draws: number }>>;
  
  // Get standings for a league
  static async getStandings(leagueId: string): Promise<Result<StandingsRow[]>>;
  
  // Calculate matchup scores from roster snapshots
  static async calculateMatchupScores(matchupId: string, weekNumber: number): Promise<Result<{ user1Score: number; user2Score: number }>>;
}
```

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

## Database Queries Needed

### Matchup Queries (`/lib/database/queries/matchup_queries.ts`)

```typescript
// Get all matchups for a league
export async function findByLeagueId(leagueId: string): Promise<Result<Matchup[]>>;

// Get matchups for a specific team
export async function findByTeam(leagueId: string, userId: string): Promise<Result<Matchup[]>>;

// Get matchup by ID
export async function findById(matchupId: string): Promise<Result<Matchup>>;

// Get matchups by week
export async function findByWeek(leagueId: string, weekNumber: number): Promise<Result<Matchup[]>>;
```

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

### Phase 1: Foundation
- Create `MatchupService` and queries
- Update rosters page to use DB
- Add permission check to team page

### Phase 2: Schedule & Match
- Create schedule page (all matchups)
- Create match page (head-to-head)
- Create team schedule page

### Phase 3: Standings
- Create standings page
- Calculate records from matchups
- Add sorting and filtering

### Phase 4: Trading
- Create `TradeService` and queries
- Create Trade Modal component
- Integrate trade buttons on rosters and team pages

## Component Reusability

**Shared Components:**
- `TeamCard` - Display team info (name, icon, manager)
- `MatchupCard` - Display matchup with scores
- `RosterView` - Display roster (read-only for matchups)
- `Scores` - Already exists, reuse for standings

## Data Flow Example: Matchup Page

```
User visits /league/[shortCode]/match/[matchupId]
  ↓
Server Component fetches:
  - Matchup by ID
  - Team 1 member + profile
  - Team 2 member + profile
  - Roster snapshots for both teams for the week
  - Enriched player data
  ↓
Calculate scores from roster snapshots + player_weekly
  ↓
Render MatchupPage with:
  - MatchupHeader (teams, scores, week)
  - TeamRosterView (side-by-side)
  - ScoreBreakdown (optional)
```
