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

https://adtjrzxmjarshrlpghsf.supabase.co/functions/v1/draft-auto-pick





Caller: should the function require/accept caller and validate it equals drafts.current_user_id? (yes/no/optional)
    Yes we should validate that the drafts.current_user_id is the caller uuid.
Picking user: should the pick always use drafts.current_user_id (recommended), or compute the next user via leagues_members?
    The pick should always use the drafts.current_user_id as that should be the only user ever making picks in the db.
Queue order: use rank ASC, created_at ASC? (confirm)
    the queue order should be done only by which rank is #1
Random fallback: OK to use ORDER BY random() LIMIT 1? (good for N≈100s; if you have 10k+ candidate players we should choose an alternative)
    There will be roughy 150 total available players if no picks have been made, what do you think is the best option? 
After inserting pick, should the function automatically advance drafts.current_pick and compute next drafts.current_user_id using leagues_members and draft_order_type? (yes/no — if yes, confirm snake behavior rules).
    Right now we are using a trigger draft_picks_after_insert_advance_draft to advance the draft after a pick is made. Can this trigger be reused or would it already advance the pick because its waiting to an update to draft_picks? 
Response format preference: JSON { success, pick, draft } or return draft_picks row directly?
    The response can be the JSON object. 

Once you confirm these, I’ll produce the complete PL/pgSQL function SQL for review (and then we can run it).