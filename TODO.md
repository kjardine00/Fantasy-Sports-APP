# TODO

> Emojis for logging: ❌ ✅ ⚠️ 💾

---

## 🔴 CRITICAL / HIGH PRIORITY

- [ ] **VERY IMPORTANT**: Do the postgres database update
- [ ] Setup a Daily and Weekly cron job to update the app
  - **Weekly:**
    - Advance the Week in `public.weeks`
    - Determine Week Winners
  - **Daily:**
    - Pull data from the API
    - Score the data and lock rosters

---

## 🎯 MVP FEATURES

- [ ] Score Tracking
- [ ] Stat Retrieval **In progress, it technically all has function but needs to be connected and the endpoint needs to be verified**
- [ ] Player Trading 

---

## 🔧 REFACTORING / TECHNICAL DEBT

- [ ] Rework the `assets.ts` to fix references for all the icons etc
- [ ] Swap all `<img>` with Next.js's `<Image>`

---

## 📧 EMAIL / NOTIFICATIONS

- [ ] Supabase - Setup Email
- [ ] Supabase - Invite Email Migration from Resend (I think? :shrug:)

---

## 🎨 UX / UI IMPROVEMENTS

- [ ] Do a pass on all team icons and convert them to links to the correct places for UX

---

## 🎮 DRAFT FEATURES

- [ ] Draft Help Modal
- [?] Setup Realtime for Draft countdown Cards maybe

---

## 📄 DOCUMENTATION

- [ ] Implement these pages and modals - FAQ/Explainer Articles

---

## ✨ NICE TO HAVES

- [ ] Draftable players pagination
- [ ] Players page pagination
- [ ] Admin page
  - IRL League Trades
  - Manually Pull From API stats
  - Team Select Pull Stats

---

## 🧪 QA TESTING (1/16)

- [ ] Tooltips for settings

==================

league-logo 1600px x 896px
text 3333 * 347
logo 2040 * 720
icon 1200 * 1200
jersey 800 * 800


TODO: Randomize the draft order on draft start

QA: PickQueue component seems delicate and breaks when giving it too many actions
Draft page bg should be sticky 
Autopick
Draft Order component showing incorrectly
something with the local machine being behind in time giving a player extra time? 

Roster Page moving to week doesn't save in edit mode, 
week selector to have the week selected in the middle so I can click backwards
bench players want to see what their stats are
add a button on the roster page to copy previous week as well as add an afk roster thing to tranfer previous week to next week when the next week is over, 

TODO: Add a validation to not allow a draft of players to happen until I have set the teams for the IRL teams