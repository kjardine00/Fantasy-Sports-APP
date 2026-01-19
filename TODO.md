// Emojis for logging : ❌ ✅ ⚠️ 💾

10/8/2025
[] Database>Queries - check all DB queries are updating the updated_at fields
[] Supabase - Setup Email
[] Supabase - Invite Email Migration from Resend I think? :shrug:

11/16/2025
[] Create a way to get all the player data on load so the ux doesnt need to refresh or request so much data from the backend

11/21/2025
[] Change the RLS and the Realtime Subscription events from '*' to a specific type 'INSERT" etc.

12/14/2025
[] refactor DraftProvider to accept initial SSR data while keeping the real-time update functionality?
[] take a look at other pages that might also need the above refactor
[] Fix the pickqueue drag and drop so the delete button is accessible

team page the draft countdown doesn't convert correctly

do something with rosters tab before draft happens to be more clear

team page - edit mode changing weeks doesn't show the different weeks rosters. 

rework the draft countdown. 

figure out if all the settings actually do anything, I think I removed this 
    - Allow duplicate players
    - Number of duplicates

Write FAQ/Explainer Articles

FEATURES FOR MVP
    Score Tracking
    Stat Retrieval 
    Player Trading?

# Nice to haves:
    Setup Realtime for Draft countdown Cards maybe
    draftable players pagination
    players page pagination
    Admin page
        IRL League Trades
        Manually Pull From API stats
    Swap all <img> with next.js's <Image>
    Do the REFACTORING Guide for the backend and DB. 
    Move the team page to under the league/[shortcode]/team?teamId
    Do a pass on all teamicons and convert them to links to the correct places for ux
    fix the team matches page because rn it fetches based on the matchups not based on user and its round about and kinda foul

    
Draft Notes:
Sounds should play when a pick is made and when it is your turn 

Draft Help Modal 

bugs: 
spacing on the title on pageheader component needs more padding

TODO: VERY IMPORTANT = Do the postgres database update

double check that a league can't change the leagues number of managers to less than the already setup amount. 
TEST: when the setting allow duplicate characters to be selected. (Maybe just remove this setting)
BUG: TeamPage loads the Setlineup very slowly

TODO: Setup a Daily and Weekly cron job to update the app
Weekly: 
    Advance the Week in public.weeks
    Determine Week Winners

Daily: 
    Pull data from the API 
    Score the data and lock rosters

==================
QA TEST - 1/16
[] Tooltips for settings
[?] Draft completed did not change to true
[] RLS policy on league memebrs to see other all single teams schedule
[x] Can edit other teams logo and name that is bad
[x] schedule draft should open the modal after reroute to settings
[] last pick r1 is causing first pick of r2 to skip causing the draft to break, I think this also breaks the auto-pick
[x] settings should be locked after draft is completed
