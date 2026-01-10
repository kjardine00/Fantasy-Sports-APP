// Emojis for logging : ❌ ✅ ⚠️ 💾

10/8/2025
[] Database>Queries - check all DB queries are updating the updated_at fields
[] Supabase - Setup Email
[] Supabase - Invite Email Migration from Resend I think? :shrug:

10/23/2025
[] Create an Error page where the UserContext can throw the user to when it errors

11/3/2025
[] CountDownTimer shouldn't show zeroed values like hours or days if there is only minutes left. DraftInfoCard and Waiting Room and Teams Page
[] Draft page are you sure if you want to navigate away from this page before letting you leave the current page

11/5/2025
[] Remove Player from queue PickQueue.tsx
[] Reorder Queue PickQueue.tsx

11/16/2025
[] Create a way to get all the player data on load so the ux doesnt need to refresh or request so much data from the backend
[] Loading page while we wait for a realtime subscription to connect so the no actions can be made until that is connected

11/19/2025
[] Drop the pick_order column in draft_picks

11/21/2025
[] Change the RLS and the Realtime Subscription events from '*' to a specific type 'INSERT" etc.

11/25/25
[] Have invite link generic hide itself when the league is full

12/3/2025
[] Setup Something for first week for the league? IDK This is weird because schedule stuffs

12/08/2025
[] Fix bug where when the draft starts manually there isn't a current draft set first and then the page loads and then there isn't a current drafter so nothing loads if you refresh it works but the timer already is started which is bad. 

12/14/2025
[] refactor DraftProvider to accept initial SSR data while keeping the real-time update functionality?
[] take a look at other pages that might also need the above refactor
[] Fix the pickqueue drag and drop so the delete button is accessible


https://adtjrzxmjarshrlpghsf.supabase.co/functions/v1/draft-auto-pick

change for the sake of change

Doesn't have the public 

Delete Btn on members page
name requires a space kinda bad design
email validation didn't check for "."

chemistry option create league is not clear
create or join league in navbar
settings a tooltip Passover
	snake type explain how it works


league creation use chem doesn't save that setting, 

need to refresh the profile dropdown with new leagues upon league creation


countdown 0

popup on league creation to set team name and icon


team icon selector doesn't select the icon if using only the arrows

team roster page check if draft is completed or not

team page the draft countdown doesn't convert correctly

revisit text on draft countdown card

breadcrumb back button on the team is not obvious

do something with rosters tab before draft happens to be more clear

team page - edit mode changing weeks doesn't show the different weeks rosters. 

Draft auto pick / realtime subscription doesn't work in vercel

rework the draft countdown. 
