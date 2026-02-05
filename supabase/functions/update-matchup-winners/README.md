# update-matchup-winners

Edge function for the weekly cron job: sets `winner_id` on matchups for a given week using `user1_score` and `user2_score`.

## 1. Apply the migration (database)

The function calls the RPC `update_matchup_winners_for_week`. That SQL function is created by the migration in `supabase/migrations/20250204000000_update_matchup_winners_for_week.sql`.

**Option A – Hosted Supabase (recommended)**

1. Install Supabase CLI if needed: `npm install` (you have `supabase` in devDependencies).
2. Log in and link your project (one-time):
   ```bash
   npx supabase login
   npx supabase link --project-ref YOUR_PROJECT_REF
   ```
   Get `YOUR_PROJECT_REF` from the Supabase dashboard URL: `https://supabase.com/dashboard/project/<project-ref>`.
3. Push migrations so the new SQL function exists:
   ```bash
   npx supabase db push
   ```

**Option B – Run the migration manually**

In the Supabase Dashboard → **SQL Editor**, run the contents of `supabase/migrations/20250204000000_update_matchup_winners_for_week.sql`.

## 2. Deploy the edge function

From the repo root:

```bash
npx supabase functions deploy update-matchup-winners
```

If you haven’t linked the project, run `npx supabase link --project-ref YOUR_PROJECT_REF` first.

The function will be available at:

`https://<project-ref>.supabase.co/functions/v1/update-matchup-winners`

## 3. Call it (e.g. from a weekly cron)

**Request**

- **Method:** `POST`
- **Headers:** `Authorization: Bearer <SUPABASE_ANON_KEY>` or `<SUPABASE_SERVICE_ROLE_KEY>`, `Content-Type: application/json`
- **Body:** `{ "week_number": 3 }` (use the week that just ended)

**Example (curl)**

```bash
curl -X POST "https://YOUR_PROJECT_REF.supabase.co/functions/v1/update-matchup-winners" \
  -H "Authorization: Bearer YOUR_ANON_OR_SERVICE_ROLE_KEY" \
  -H "Content-Type: application/json" \
  -d '{"week_number": 3}'
```

**Example (fetch)**

```ts
const res = await fetch(
  `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/update-matchup-winners`,
  {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ week_number: 3 }),
  }
);
```

Use the **service role** key for cron jobs (it bypasses RLS). Keep it server-side only; never expose it in the browser.

## 4. Setting up the weekly cron

- **Vercel:** Add a cron job in `vercel.json` that hits the edge function URL with the correct week (e.g. compute “last week” in the handler).
- **Supabase Cron (Pro):** You can use pg_cron to call the RPC directly, or call the edge function via `http_request` if enabled.
- **External (e.g. cron.org):** Schedule a weekly HTTP POST to the function URL with the appropriate `week_number`.

After the migration and deploy, the only thing left is to call this URL once per week with the week that just ended.
