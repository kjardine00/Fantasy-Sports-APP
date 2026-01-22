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
- [ ] Double check that a league can't change the league's number of managers to less than the already setup amount

---

## 🐛 BUGS

- [ ] Last pick r1 is causing first pick of r2 to skip causing the draft to break (also breaks the auto-pick) - **NEEDS TESTING**
- [ ] TeamPage loads the Setlineup very slowly
- [x] Team page - the draft countdown doesn't convert correctly (Couldn't replicate)
- [x] Spacing on the title on PageHeader component needs more padding
- [x] Team page - edit mode changing weeks doesn't show the different weeks' rosters
- [x] Fix the pickqueue drag and drop so the delete button is accessible
- [x] Fix the team matches page because rn it fetches based on the matchups not based on user and its round about and kinda foul

---

## 🎯 MVP FEATURES

- [ ] Score Tracking
- [ ] Stat Retrieval
- [ ] Player Trading

---

## 🔧 REFACTORING / TECHNICAL DEBT

- [ ] Database > Queries - check all DB queries are updating the `updated_at` fields
- [ ] Change the RLS and the Realtime Subscription events from '*' to a specific type ('INSERT', etc.)
- [ ] Refactor DraftProvider to accept initial SSR data while keeping the real-time update functionality
- [ ] Take a look at other pages that might also need the above refactor
- [ ] Do the REFACTORING Guide for the backend and DB
- [ ] Rework the `assets.ts` to fix references for all the icons etc
- [ ] Swap all `<img>` with Next.js's `<Image>`

---

## 📧 EMAIL / NOTIFICATIONS

- [ ] Supabase - Setup Email
- [ ] Supabase - Invite Email Migration from Resend (I think? :shrug:)

---

## 🎨 UX / UI IMPROVEMENTS

- [ ] Create a way to get all the player data on load so the UX doesn't need to refresh or request so much data from the backend
- [ ] Do something with rosters tab before draft happens to be more clear
- [ ] Do a pass on all team icons and convert them to links to the correct places for UX
- [ ] Move the team page to under the `league/[shortcode]/team?teamId`

---

## ⚙️ SETTINGS / CONFIGURATION

- [ ] Figure out if all the settings actually do anything (I think I removed this):
  - Allow duplicate players
  - Number of duplicates
- [ ] TEST: when the setting allow duplicate characters to be selected (Maybe just remove this setting)

---

## 🎮 DRAFT FEATURES

- [ ] Sounds should play when a pick is made and when it is your turn
- [ ] Draft Help Modal
- [ ] Setup Realtime for Draft countdown Cards maybe

---

## 📄 DOCUMENTATION

- [ ] Write FAQ/Explainer Articles

---

## ✨ NICE TO HAVES

- [ ] Draftable players pagination
- [ ] Players page pagination
- [ ] Admin page
  - IRL League Trades
  - Manually Pull From API stats

---

## 🧪 QA TESTING (1/16)

- [ ] Tooltips for settings
- [x] RLS policy on league members to see other all single teams schedule
- [?] Draft completed did not change to true
- [ ] Last pick r1 is causing first pick of r2 to skip causing the draft to break, I think this also breaks the auto-pick - **NEEDS TESTING**

==================

league-logo 1600px x 896px
text 3333 * 347
logo 2040 * 720
icon 1200 * 1200
jersey 800 * 800


TODO: Randomize the draft order on draft start