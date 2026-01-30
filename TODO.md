# TODO

> Emojis for logging: ❌ ✅ ⚠️ 💾

---

## 🔴 CRITICAL / HIGH PRIORITY

- [ ] Setup a Daily and Weekly cron job to update the app
  - **Weekly:**
    - Advance the Week in `public.weeks`
    - Determine Week Winners
  - **Daily:**
    - Pull data from the API
    - Score the data and lock rosters

---

## 🎯 MVP FEATURES

- [ ] Score Tracking **This just needs edge functions to be created to make calls to in the db**
- [ ] Stat Retrieval **In progress, it technically all has function but needs to be connected and the endpoint needs to be verified**
- [ ] Player Trading **Almost done just need to hookup the confirm, deny, retract buttons**

---

## 🔧 REFACTORING / TECHNICAL DEBT

- [ ] Rework the `assets.ts` to fix references for all the icons etc
- [ ] Swap all `<img>` with Next.js's `<Image>`

---

## 📧 EMAIL / NOTIFICATIONS

- [ ] Supabase - Setup Email
- [ ] Supabase - Invite Email Migration from Resend (I think? :shrug:)

---

## 🎮 DRAFT FEATURES

- [?] Setup Realtime for Draft countdown Cards maybe

---

## 📄 DOCUMENTATION

- [ ] Implement these pages and modals - FAQ/Explainer Articles

---

## ✨ NICE TO HAVES

- [ ] Players page pagination
- [ ] Admin page
  - IRL League Trades
  - Manually Pull From API stats
  - Team Select Pull Stats

==================

league-logo 1600px x 896px
text 3333 * 347
logo 2040 * 720
icon 1200 * 1200
jersey 800 * 800


TODO: Randomize the draft order on draft start

QA: PickQueue component seems delicate and breaks when giving it too many actions
Draft Order component showing incorrectly
something with the local machine being behind in time giving a player extra time? 

bench players want to see what their stats are **This isn't happening rn because the players pitching and batting stats are seperate**
add a button on the roster page to copy previous week as well as add an afk roster thing to tranfer previous week to next week when the next week is over, 

TODO: Add a validation to not allow a draft of players to happen until I have set the teams for the IRL teams
TODO: Setup Recent Activity
  League Created - Pencil
  Member Joined - UserRoundPlus
  Member Removed - UserRoundMinus
  Draft Scheduled - CalendarCheck
  Draft Completed - SquareCheckBig
  Trade Completed - ArrowRightLeft
  Week Completion - Trophy
    + Winners From Week
TODO: Fix individual Schedule
TODO: Update a db for matches from irl league instead of the current api implementation.

TEST: Draft, Whole PAge from league creation to weekly scores