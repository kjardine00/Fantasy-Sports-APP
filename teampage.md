# Team Page Structure & Data Requirements

## Route
`/team?leagueId={leagueId}&teamId={teamId}`

---

## Page Structure
TeamPage (Server Component)
├── TeamInfoCard (Server Component)
│ └── DraftCard (Client Component)
├── RosterCard (Client Component) Does this have to be client side? 
│ ├── WeekRange (Client Component)
│ └── SetLineUp (Client Component)
└── GlossaryCard (Server Component)

---

## Component Data Requirements

### 1. TeamInfoCard
**Type:** Server Component

### Props:
- teamName
- teamLogo
- teamManager
- leagueName
- leagueId
- leagueShortCode
- teamRecord?

#### Data Fetched Internally:
- **Draft Data** - Fetched via `getDraftByLeagueIDAction(leagueId)`
  - Used to conditionally show `DraftCard` if draft is not completed
  - Fields needed:
    - `draft_order_type` ("snake" | "auction")
    - `scheduled_start` (Date)
    - `is_completed` (boolean)

---

### 2. RosterCard
**Type:** Server Component

#### Data To Be Fetched
- **Week Selection** - User-selected week number
- **RosterData** - Players Organized by position/slot?
    - Pitcher
    - Starter
    - Bench

#### Roster Structure: 

