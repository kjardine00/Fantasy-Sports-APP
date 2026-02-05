# Set Lineup – High-Level Data Flow on Page Mount

This doc describes what happens from page load through **SetLineUp** so you can see where data comes from and where complexity lives.

---

## 1. Server (initial page load)

**Team page** (`page.tsx`) is a **server component**. It:

1. Resolves `shortCode`, `teamId` from the URL and loads league + member.
2. Gets **current week** (`TeamService.getWeek()` → e.g. week 1).
3. Fetches **enriched roster for that week** once:
   - `TeamService.getEnrichedRosterForWeek(leagueId, member.user_id, weekNumber)`
   - Returns either `roster_snapshots` for that week (with player/team data) or base roster (from `rosters`) with everyone benched.
4. Renders **TeamPageContent** and passes:
   - `weekNumber` (e.g. 1)
   - `roster` (that week’s enriched roster)
   - `leagueId`, `userId`, `isOwnTeam`, etc.

So on first paint the client receives **one week’s roster** from the server. No batch “all weeks” call here.

---

## 2. Client – RosterCard mounts

**RosterCard** is a **client component**. It receives:

- `week` (= server’s `weekNumber`)
- `roster` (= server’s roster for that week)
- `leagueId`, `userId`, etc.

On mount it does **several things in parallel**:

### A. Initial roster cache (batch load)

- **Effect (runs once on mount):**  
  `getAllEnrichedRostersByWeekAction(leagueId, userId, 7)`  
  Fetches **all 7 weeks** of roster data in one server action.
- **Server:** `TeamService.getAllRostersByWeek` → for each week 1..7, either snapshot or base roster (all benched) → then enriches with players → returns a **dense array** `[placeholder, week1, week2, ..., week7]`.
- **Client:** Builds a **Map** `rostersByWeekRef.current`: keys = week number (1..7), value = `EnrichedRosterPlayer[]` for that week. If the current week isn’t in the result, it falls back to the `roster` prop. Sets `cacheInitializedRef.current = true`, bumps `cacheVersion`, sets `isLoading = false`, `isInitialLoad = false`.

So after this effect:

- You have a **client-side cache** of rosters for weeks 1..7 (or whatever the server returned).
- **localRoster** is derived from this cache (see below).

### B. Pending trades (if own team)

- **Effect:** `getPendingTradesEnrichedForUserAction(leagueId)` to drive the “Pending Trades” UI. Independent of lineup.

### C. localRoster (derived)

- **useMemo** depends on: `weekNumber`, `roster`, `week`, `cacheVersion`.
- Reads `rostersByWeekRef.current.get(weekNumber)`.
  - If found → `localRoster = that array`.
  - If not found → `localRoster = (weekNumber === week ? roster : [])` (prop roster only when it’s the server’s week; otherwise empty).

So **localRoster** is always “roster for the **currently selected week**,” either from the cache or from the initial `roster` prop.

### D. On-demand roster fetch (backfill)

- **Effect** depends on: `weekNumber`, `leagueId`, `userId`, `weekFetching`.
- Runs only after `cacheInitializedRef.current` is true.
- If the cache **does not** have a **non-empty** roster for `weekNumber` (missing or `length === 0`), it calls:
  - `getEnrichedRosterForWeekAction(leagueId, userId, weekNumber)`  
  (single-week fetch; server again returns snapshot or base roster all benched).
- On success: writes that result into `rostersByWeekRef.current.set(weekNumber, result.data)` and bumps `cacheVersion`, so **localRoster** updates and the UI shows that week.

So any week that’s missing or empty in the batch gets **filled in on demand** when the user selects that week.

### E. player_weekly (stats for the selected week)

- **useMemo:** `rosterPlayerIds = localRoster.map(r => r.player?.id).filter(Boolean)`.
- **Effect** depends on: `weekNumber`, `rosterPlayerIds`.
  - If `rosterPlayerIds.length === 0` → clear `playerWeeklyByPlayerId`, set `playerWeeklyLoading = false`.
  - Else → `getPlayerWeeklyByPlayerIdsAndWeekAction(rosterPlayerIds, weekNumber)` → on success builds `playerWeeklyByPlayerId: Record<player_id, PlayerWeekly>` and sets `playerWeeklyLoading = false`.

So **player_weekly** is fetched **per selected week** and **per current roster** (from cache or prop). SetLineUp only receives the result; it doesn’t fetch.

### F. displayLineupState (input to SetLineUp)

- **useMemo** depends on: `editMode`, `lineupState`, `localRoster`.
- If in edit mode and `lineupState` exists → use that (from **useRosterCard**).
- Else: **derive from localRoster**:
  - Split `localRoster` by `slot_role`: Pitcher, Active, Bench.
  - Build **pitching** (1 slot), **batting** (6 slots), **bench** (everyone else).
  - Return a **LineupState** (pitching slots, batting slots, bench, limits).

So **SetLineUp** receives **displayLineupState**, which is either the editable draft in memory or the “saved” view derived from **localRoster**.

---

## 3. What SetLineUp receives (no fetching)

SetLineUp is **presentation + drag-and-drop**. It does **not** call any server or load any data. It receives:

| Prop | Source |
|------|--------|
| `lineupState` | **displayLineupState** from RosterCard (derived from **localRoster** or edit state). |
| `editMode` | useRosterCard (RosterCard). |
| `onLineupChange` | useRosterCard (updates local lineup state / save flow). |
| `weekNumber` | RosterCard state (week selector). |
| `playerWeeklyByPlayerId` | RosterCard state, filled by **getPlayerWeeklyByPlayerIdsAndWeekAction** for the selected week. |
| `playerWeeklyLoading` | RosterCard state, true while that action is in flight. |

So on mount of SetLineUp:

1. It gets **lineupState** (from RosterCard’s **localRoster** → displayLineupState).
2. It gets **weekNumber** and **player_weekly** data for that week (already loaded by RosterCard).
3. It renders PitchingZone, BattingZone, BenchZone and drag overlay; all data is passed down from RosterCard.

---

## 4. Summary – “on mount of the page”

1. **Server** loads **one week** (current week) and its roster → passes `weekNumber` + `roster` to the client.
2. **RosterCard** mounts and:
   - Starts **batch load**: all 7 weeks via **getAllEnrichedRostersByWeekAction**.
   - Shows loading until that finishes (or errors and falls back to current week only).
   - Builds **localRoster** from cache for the **selected week** (initially = server week).
   - If the selected week is missing or empty in the cache, **on-demand** fetches that week with **getEnrichedRosterForWeekAction**.
   - For the selected week, fetches **player_weekly** with **getPlayerWeeklyByPlayerIdsAndWeekAction**.
   - Derives **displayLineupState** from **localRoster** (or edit state) and passes it to SetLineUp.
3. **SetLineUp** mounts only when **displayLineupState** is set (and not in initial load spinner). It just renders the lineup and weekly stats from the props above; it does not fetch anything.

So the **complexity** is in **RosterCard**: two roster data sources (batch + on-demand), one player_weekly source, cache in a ref, and derived state for the selected week. SetLineUp stays a pure consumer of that state.
