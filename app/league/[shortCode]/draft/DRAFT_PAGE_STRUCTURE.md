# Draft Page Structure

## High-Level Overview

```
DraftPage (Main Page Component)
├── Contexts & Providers
├── Custom Hooks
├── Real-time Subscriptions
├── Navigation Guards
├── Layout Structure
└── Child Components
```

---

## 1. Page Component: `page.tsx`

**Location:** `app/league/[shortCode]/draft/page.tsx`  
**Lines:** 179  
**Type:** Client Component

### Responsibilities
- Layout orchestration (3-column layout)
- Navigation blocking during active draft
- Modal management (completion & navigation warnings)
- Real-time subscription setup
- Event handlers for draft lifecycle

---

## 2. Contexts & Providers

### `DraftContext` / `DraftProvider`
**Location:** `context/DraftContext.tsx`, `context/DraftProvider.tsx`

**Provides:**
- `draft: Draft | null` - Current draft state
- `myQueue: QueueItemWithPlayer[]` - User's pick queue
- `myRoster: RosterItemWithPlayer[]` - User's drafted players
- `isLoading: boolean` - Loading state
- `error: string | null` - Error state
- `leagueId: string` - League ID
- `currentUserId: string` - Current user ID
- `isCommissioner: boolean` - Commissioner status
- `refreshDraft()` - Refresh draft data
- `refreshMyQueue()` - Refresh queue
- `refreshMyRoster()` - Refresh roster

**Data Sources:**
- `getActiveDraftAction()` - Fetches active draft
- `getUserQueueAction()` - Fetches user queue
- `getDraftPicksAction()` - Fetches user picks
- Supabase real-time subscription on `drafts` table

### `LeagueContext` / `useLeague()`
**Location:** `../LeagueContext.tsx`

**Provides:**
- `league: League` - League data
- `leagueMember: LeagueMember` - Current user's member data
- `profile: Profile` - User profile
- `allMembers: LeagueMember[]` - All league members
- `isCommissioner: boolean` - Commissioner status

---

## 3. Custom Hooks

### `useDraftChannel(onPickMade, onDraftEnd, onPicksChanged)`
**Location:** `hooks/useDraftChannel.ts`

**Purpose:** Real-time Supabase subscriptions for draft updates

**Subscriptions:**
1. **`draft:{draftId}`** - Draft metadata changes
   - Calls `refreshDraft()` on broadcast
2. **`drafts:{draftId}:draft_picks`** - Pick changes
   - Calls `refreshMyRoster()` + `onPickMade()`
3. **`draft:{draftId}:queues`** - Queue changes
   - Calls `refreshMyQueue()` on broadcast

**Draft End Detection:**
- Monitors `current_round > total_rounds`
- Calls `onDraftEnd()` when draft completes

**Used In:** `page.tsx`

---

### `useDraftablePlayers()`
**Location:** `hooks/useDraftablePlayers.ts`

**Purpose:** Fetch and manage available players for drafting

**Returns:**
- `draftablePlayers: EnrichedPlayer[]` - Available players
- `isLoading: boolean` - Loading state
- `error: string | null` - Error state
- `refresh()` - Refresh players list

**Data Source:** `fetchDraftablePlayersAction(draft.id)`

**Used In:** `DraftablePlayers.tsx`

---

### `usePickQueue()`
**Location:** `hooks/usePickQueue.ts`

**Purpose:** Manage auto-pick state for queue

**Returns:**
- `queue: DraftQueue[]` - Queue items (currently empty)
- `autoPick: boolean` - Auto-pick enabled state
- `setAutoPick(boolean)` - Toggle auto-pick

**Note:** Currently a placeholder hook

**Used In:** `PickQueue.tsx`

---

## 4. Navigation Guards

### Browser Navigation Blocking
**Implementation:** `useEffect` with `beforeunload` event

**Logic:**
- Blocks browser navigation (back/forward/close) when `shouldBlockNavigationRef.current === true`
- Allows navigation when draft ends or user confirms

### Internal Link Interception
**Implementation:** `useEffect` with click event listener

**Logic:**
- Intercepts all `<a>` tag clicks
- Shows confirmation modal for internal navigation
- Stores pending navigation in `pendingNavigationRef`
- Only blocks same-origin navigation

### Navigation Modals
1. **Completion Modal** - Shows when draft ends
   - Non-dismissible
   - Redirects to schedule page
2. **Navigation Warning Modal** - Shows when user tries to navigate away
   - Dismissible
   - Options: "Leave" or "Stay"

---

## 5. Layout Structure

### Sticky Header Section
```
<div className="sticky top-20 z-40">
  <Banner />
  <DraftOrder />
</div>
```

### Main Content Area (3-Column Layout)
```
Left Sidebar (w-80 xl:w-96)
├── PickQueue
└── Roster

Main Column (flex-1)
└── DraftablePlayers

Right Sidebar (w-80 xl:w-96)
└── PickHistory
```

---

## 6. Child Components

### `<Banner />`
**Location:** `components/Banner.tsx`

**Purpose:** Top navigation bar with league name and controls

**Features:**
- League name display
- Sound toggle button (mute/unmute)
- Draft Help link to `/rules`

**Props:**
- `draftAppName?: string` (default: "Fantasy Sports Draft")
- `soundOn?: boolean` (optional external control)
- `onSoundToggle?: () => void` (optional external handler)

**Hooks:**
- `useLeague()` - Gets league name

**State:**
- `internalSoundOn: boolean` - Internal sound state (if not controlled externally)

---

### `<DraftOrder />`
**Location:** `components/DraftOrder/DraftOrder.tsx`

**Purpose:** Display current draft state and order

**Sub-components:**
- `<RoundNumber />` - Shows "Round X of Y"
- `<DraftOrderTimer />` - Countdown timer (⚠️ to be removed)
- `<CurrentDrafter />` - Who's currently picking
- `<UpcomingPicks />` - Next 10 picks preview

**Hooks:**
- `useDraft()` - Draft state
- `useLeague()` - League members

**Logic:**
- Snake draft order calculation
- Current drafter identification
- Upcoming picks calculation

**See:** `components/DraftOrder/STRUCTURE.md` for detailed breakdown

---

### `<PickQueue />`
**Location:** `components/Roster&Queue/PickQueue.tsx`

**Purpose:** Manage user's pick queue with drag-and-drop reordering

**Features:**
- Drag-and-drop reordering (SortableList)
- Auto-pick functionality
- Add/remove players from queue
- Pick from queue when on the clock

**Hooks:**
- `useDraft()` - Queue data, draft state
- `usePickQueue()` - Auto-pick state

**State:**
- `items: QueueItemWithRequiredId[]` - Local queue items
- `pickingPlayerId: string | null` - Currently picking player
- `deletingPlayerId: string | null` - Currently deleting player
- `lastAutopickPickRef: number | null` - Track autopick triggers

**Actions:**
- `reorderQueueItemsAction()` - Reorder queue
- `autoDraftPickAction()` - Auto-pick from queue
- `makeDraftPickAction()` - Make manual pick
- `removeFromQueueAction()` - Remove from queue

**Auto-pick Logic:**
- Triggers when `autoPick === true` and user is on the clock
- Picks first player in queue automatically
- Prevents duplicate triggers per pick number

---

### `<Roster />`
**Location:** `components/Roster&Queue/Roster.tsx`

**Purpose:** Display user's drafted players

**Features:**
- Simple list display
- Player icon, name, and team jersey
- Numbered list (pick order)

**Hooks:**
- `useDraft()` - Gets `myRoster`

**Data:**
- `myRoster: RosterItemWithPlayer[]` - Already enriched with player data

**Display:**
- Shows "No players in roster yet" if empty
- Each pick shows: number, character icon, name, team jersey

---

### `<DraftablePlayers />`
**Location:** `components/MainSection/DraftablePlayers.tsx`

**Purpose:** Main drafting interface - list of available players

**Features:**
- Filter by team
- Filter by character type/class
- Pick player (when on the clock)
- Add to queue (when not on the clock)
- Search functionality
- Loading/error states

**Hooks:**
- `useDraftablePlayers()` - Fetches available players
- `useDraft()` - Draft state, user ID

**State:**
- `pickingPlayerId: string | null` - Currently picking player
- `teamFilter: string` - Team filter
- `typeFilter: string` - Type filter

**Actions:**
- `makeDraftPickAction()` - Pick player (when on clock)
- `addToQueueAction()` - Add to queue (when not on clock)

**Sub-components:**
- `<PlayerTable />` - Renders player list with filters

**Refresh Triggers:**
- When `draft.current_pick` changes
- After successful pick/queue action

---

### `<PickHistory />`
**Location:** `components/PickHistory/PickHistory.tsx`

**Purpose:** Display all draft picks in reverse chronological order

**Features:**
- Scrollable list of all picks
- Shows newest picks at top
- Displays team name, player info, pick number
- Real-time updates via subscription

**Hooks:**
- `useDraft()` - Draft ID
- `useLeague()` - All members (for team name mapping)
- `useDraftChannel()` - Subscribe to pick changes

**State:**
- `picks: PickWithPlayer[]` - All draft picks
- `isLoading: boolean` - Loading state
- `hasLoadedRef: boolean` - Track initial load

**Data Source:**
- `getDraftPicksAction(draft.id)` - Fetches all picks
- Real-time updates via `useDraftChannel` subscription

**Sub-components:**
- `<PickCard />` - Individual pick display

**Sorting:**
- Sorted by `pick_number` descending (newest first)

---

## 7. Modals

### `<ConfirmationModal />` (Completion)
**Props:**
- `isOpen: showCompletionModal`
- `title: "Draft Complete! 🎉"`
- `description: "All picks have been made. Your roster is ready!"`
- `confirmText: "View Schedule"`
- `variant: "primary"`
- `isDismissible: false`

**Action:** Navigates to `/league/{shortCode}/schedule/{teamId}`

---

### `<ConfirmationModal />` (Navigation Warning)
**Props:**
- `isOpen: showNavigationModal`
- `title: "Leave Draft Page?"`
- `description: "Are you sure you want to navigate away from the draft?"`
- `confirmText: "Leave"`
- `cancelText: "Stay"`
- `variant: "warning"`
- `isDismissible: true`

**Actions:**
- Confirm: Navigates to pending route
- Cancel: Stays on page

---

## 8. Data Flow

```
DraftProvider
    ├─→ Fetches draft data
    ├─→ Subscribes to draft updates (Supabase)
    └─→ Provides context to all components

DraftPage
    ├─→ useDraftChannel() → Real-time subscriptions
    ├─→ Navigation guards → Block navigation
    └─→ Layout components

Component Data Flow:
    DraftOrder → useDraft() + useLeague() → Calculates order
    PickQueue → useDraft() → myQueue → Drag & drop
    Roster → useDraft() → myRoster → Display
    DraftablePlayers → useDraftablePlayers() → Fetch players
    PickHistory → getDraftPicksAction() → All picks
```

---

## 9. Real-time Updates

### Supabase Channels
1. **Draft Metadata** (`draft:{draftId}`)
   - Updates: Draft status, current pick, round, etc.
   - Action: `refreshDraft()`

2. **Draft Picks** (`drafts:{draftId}:draft_picks`)
   - Updates: New picks made
   - Actions: `refreshMyRoster()`, `onPickMade()`

3. **Draft Queues** (`draft:{draftId}:queues`)
   - Updates: Queue changes
   - Action: `refreshMyQueue()`

### Update Triggers
- Pick made → All components refresh
- Queue updated → PickQueue refreshes
- Draft state changes → DraftOrder updates
- New pick → PickHistory updates

---

## 10. File Structure

```
app/league/[shortCode]/draft/
├── page.tsx                          (Main page - 179 lines)
├── layout.tsx                        (Layout wrapper)
├── DRAFT_PAGE_STRUCTURE.md          (This file)
│
├── context/
│   ├── DraftContext.tsx              (Context definition)
│   └── DraftProvider.tsx             (Context provider)
│
├── hooks/
│   ├── useDraftChannel.ts            (Real-time subscriptions)
│   ├── useDraftablePlayers.ts        (Player fetching)
│   └── usePickQueue.ts               (Queue state)
│
└── components/
    ├── Banner.tsx                     (Top banner)
    │
    ├── DraftOrder/
    │   ├── DraftOrder.tsx            (Main order component)
    │   ├── RoundNumber.tsx           (Round display)
    │   ├── DraftOrderTimer.tsx       (Timer - to be removed)
    │   ├── CurrentDrafter.tsx        (Current picker)
    │   ├── UpcomingPicks.tsx         (Next picks)
    │   └── STRUCTURE.md              (DraftOrder docs)
    │
    ├── Roster&Queue/
    │   ├── PickQueue.tsx             (Queue management)
    │   └── Roster.tsx                (Drafted players)
    │
    ├── MainSection/
    │   ├── DraftablePlayers.tsx       (Main drafting UI)
    │   ├── PlayerTable.tsx           (Player list)
    │   └── PlayerRow.tsx             (Player row)
    │
    └── PickHistory/
        ├── PickHistory.tsx            (All picks display)
        └── PickCard.tsx              (Individual pick)
```

---

## 11. Key Responsibilities by Component

### DraftPage
1. **Layout Orchestration** - 3-column responsive layout
2. **Navigation Protection** - Block navigation during draft
3. **Lifecycle Management** - Handle draft start/end
4. **Modal Management** - Completion & navigation warnings

### DraftProvider
1. **Data Fetching** - Draft, queue, roster
2. **Real-time Subscriptions** - Supabase channels
3. **State Management** - Loading, error, data states

### useDraftChannel
1. **Real-time Updates** - Subscribe to draft changes
2. **Event Handling** - Pick made, draft end callbacks
3. **Channel Management** - Setup/cleanup subscriptions

### DraftOrder
1. **Order Calculation** - Snake draft logic
2. **Current State** - Who's picking now
3. **Upcoming Picks** - Next 10 picks preview

### PickQueue
1. **Queue Management** - Add/remove/reorder
2. **Auto-pick** - Automatic picking from queue
3. **Drag & Drop** - Reorder queue items

### DraftablePlayers
1. **Player Display** - Available players list
2. **Filtering** - Team and type filters
3. **Actions** - Pick or queue players

### PickHistory
1. **History Display** - All picks made
2. **Real-time Updates** - New picks appear automatically
3. **Team Mapping** - Show team names for picks

---

## 12. Suggested Refactoring Opportunities

### Simplify State
- Consolidate modal state into single hook
- Extract navigation blocking to hook
- Move draft end detection to DraftProvider

### Performance Optimizations
- Memoize expensive calculations
- Virtualize long lists (PickHistory, DraftablePlayers)
- Debounce filter inputs
- Optimize re-renders with React.memo

---

## 13. Dependencies

### External
- `next/navigation` - Router, params
- `@/lib/server_actions/draft_actions` - Server actions
- `@/lib/database/client` - Supabase client
- `@/app/components/ConfirmationModal` - Modal component
- `@/app/components/Sortable` - Drag & drop

### Internal
- `../LeagueContext` - League data
- `./context/DraftContext` - Draft data
- `./hooks/*` - Custom hooks
- `./components/*` - Child components

---

## 14. State Management Summary

### Global State (Context)
- Draft data (DraftProvider)
- League data (LeagueProvider)
- User queue (DraftProvider)
- User roster (DraftProvider)

### Local State (Components)
- Modal visibility (DraftPage)
- Navigation blocking (DraftPage)
- Filter states (DraftablePlayers)
- Queue items (PickQueue)
- Pick history (PickHistory)
- Loading states (various)

### Refs
- `pendingNavigationRef` - Pending navigation path
- `shouldBlockNavigationRef` - Navigation blocking flag
- `lastAutopickPickRef` - Autopick tracking
- `hasLoadedRef` - Initial load tracking

---

## 15. Event Flow

### Pick Made Flow
```
User clicks player
  ↓
DraftablePlayers.handlePlayerAction()
  ↓
makeDraftPickAction() (server action)
  ↓
Database updated
  ↓
Supabase broadcast → useDraftChannel
  ↓
refreshMyRoster() + onPickMade()
  ↓
All components update via context
```

### Queue Auto-pick Flow
```
User on the clock + autoPick enabled
  ↓
PickQueue useEffect detects condition
  ↓
autoDraftPickAction() (server action)
  ↓
Database updated
  ↓
Supabase broadcast → useDraftChannel
  ↓
refreshDraft() + refreshMyRoster()
  ↓
Components update
```

### Draft End Flow
```
current_round > total_rounds
  ↓
useDraftChannel detects end
  ↓
onDraftEnd() called
  ↓
shouldBlockNavigationRef = false
  ↓
showCompletionModal = true
  ↓
User clicks "View Schedule"
  ↓
Navigate to schedule page
```
