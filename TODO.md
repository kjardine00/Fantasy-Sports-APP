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

---

## 🔧 REFACTORING / TECHNICAL DEBT

- [ ] Rework the `assets.ts` to fix references for all the icons etc
- [ ] Swap all `<img>` with Next.js's `<Image>`


---

## 📄 DOCUMENTATION

- [ ] Implement these pages and modals - FAQ/Explainer Articles

==================

league-logo 1600px x 896px
text 3333 * 347
logo 2040 * 720
icon 1200 * 1200
jersey 800 * 800


bench players want to see what their stats are **This isn't happening rn because the players pitching and batting stats are seperate**

TODO: Cleanup for production version, i.e. remove the test-page and any unused pages/components/test-data/assets

TODO: Fix tables on the roster page to show all the complete data, Figure out a better

TEST: Draft, Whole page from league creation to weekly scores
TODO: Matchup components = real score
TODO: Matchup Edge functions
TODO: UPDATE THE Scoring db trigger // NEED TO UPDATE THE DB TRIGGER TO USE THIS look at @scoring-rules.ts
TODO: Copy last week button has issues after a trade is completed
