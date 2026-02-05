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

    ADD A preventative to schedule a draft before the IRL Draft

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


TODO: Cleanup for production version, i.e. remove the test-page and any unused pages/components/test-data/assets

TEST: Draft, Whole page from league creation to weekly scores
TODO: Copy last week button has issues after a trade is completed


===========================================================================================================

## Error Type
Console Error

## Error Message
Cannot update a component (`EditTeamForm`) while rendering a different component (`TeamIconSelector`). To locate the bad setState() call inside `TeamIconSelector`, follow the stack trace as described in https://react.dev/link/setstate-in-render


    at TeamIconSelector/handleNext/< (app/league/[shortCode]/team/[teamId]/components/TeamIconSelector.tsx:78:9)
    at TeamIconSelector (app/league/[shortCode]/team/[teamId]/components/TeamIconSelector.tsx:15:51)
    at EditTeamForm (app/league/[shortCode]/team/[teamId]/components/EditTeamForm.tsx:109:7)
    at EditTeamModal (app/league/[shortCode]/team/[teamId]/components/EditTeamModal.tsx:58:15)
    at LeaguePage (app/league/[shortCode]/page.tsx:119:7)

## Code Frame
  76 |       const newIcon = teamIcons[newIndex];
  77 |       if (newIcon?.url) {
> 78 |         onIconSelect(newIcon.url);
     |         ^
  79 |       }
  80 |       return newIndex;
  81 |     });

Next.js version: 16.1.4 (Turbopack)


====================================

draft collapsable teams should collapse upon queue/pick action

draft order should highlight the next time the user is on the clock not the next pick

autopick doesn't pick from the queue'd players first. 

trade doesn't work if there is already a roster_snapshot I think. Need to double check the logic on this one

create a trigger function on the weekly that if the roster_snapshot is empty for a week then it gets the previous weeks and copies it. 

