// Emojis for logging : ❌ ✅ ⚠️ 💾

10/8/2025
[] Database>Queries - check all DB queries are updating the updated_at fields
[] Supabase - Setup Email
[] Supabase - Invite Email Migration from Resend I think? :shrug:

11/16/2025
[] Create a way to get all the player data on load so the ux doesnt need to refresh or request so much data from the backend
[] Loading page while we wait for a realtime subscription to connect so the no actions can be made until that is connected

11/21/2025
[] Change the RLS and the Realtime Subscription events from '*' to a specific type 'INSERT" etc.

12/14/2025
[] refactor DraftProvider to accept initial SSR data while keeping the real-time update functionality?
[] take a look at other pages that might also need the above refactor
[] Fix the pickqueue drag and drop so the delete button is accessible

team page the draft countdown doesn't convert correctly

do something with rosters tab before draft happens to be more clear

team page - edit mode changing weeks doesn't show the different weeks rosters. 

Draft auto pick / realtime subscription doesn't work in vercel

rework the draft countdown. 

figure out if all the settings actually do anything, 
    - Allow duplicate players
    - Number of duplicates

Write FAQ/Explainer Articles

FEATURES FOR MVP
    Matchmaking
    Score Tracking
    Stat Retrieval 
    Player Trading?

Draft page are you sure if you want to navigate away from this page before letting you leave the current page = TEST THIS I VIBED IT


There is a bug when a new league is created an error is not being handled if the user has no draft scheduled 
    ❌ Failed to fetch draft data by league ID: Draft not found

```
## Error Type
Console Error

## Error Message
Cannot update a component (`EditTeamForm`) while rendering a different component (`TeamIconSelector`). To locate the bad setState() call inside `TeamIconSelector`, follow the stack trace as described in https://react.dev/link/setstate-in-render


    at overrideMethod (<anonymous code>:1:147461)
    at TeamIconSelector/handleNext/< (app/team/components/TeamIconSelector.tsx:78:9)
    at TeamIconSelector (app/team/components/TeamIconSelector.tsx:15:51)
    at EditTeamForm (app/team/components/EditTeamForm.tsx:107:7)
    at EditTeamModal (app/team/components/EditTeamModal.tsx:58:15)
    at LeaguePage (app/league/[shortCode]/page.tsx:99:7)

## Code Frame
  76 |       const newIcon = teamIcons[newIndex];
  77 |       if (newIcon?.url) {
> 78 |         onIconSelect(newIcon.url);
     |         ^
  79 |       }
  80 |       return newIndex;
  81 |     });

Next.js version: 16.1.1 (Turbopack)

```



# Nice to haves:
    Setup Realtime for Draft countdown Cards maybe
    draftable players pagination
    players page pagination
    




Draft Notes: 
Page requires a refresh on entering the draft - not good
Auto Pick on queue doesn't toggle on.
Draft ui elements at the top should be sticky
Sounds should play when a pick is made and when it is your turn 

Draft Help Modal 
Auto pick triggers a loop of auto picking for everyone and that is bad



bugs: 
when the league is created the first time the modal pops up and after hitting save the page doesn't rerender so the team icon is correct but it does sometimeS? 
drag and drop doesn't let pick queue access the delete button
spacing on the title on pageheader component needs more padding

