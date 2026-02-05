// Edge function: update-matchup-winners
// Call from a weekly cron job with the week that just ended.
// Sets winner_id on matchups for that week based on user1_score vs user2_score.

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Authorization, Content-Type",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  try {
    const body = await req.json().catch(() => ({})) as Record<string, unknown>;
    const url = new URL(req.url);
    const weekNumber =
      body.week_number != null
        ? Number(body.week_number)
        : Number(url.searchParams.get("week_number"));

    if (!Number.isInteger(weekNumber) || weekNumber < 1) {
      return new Response(
        JSON.stringify({ error: "week_number (integer >= 1) is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceKey) {
      return new Response(
        JSON.stringify({ error: "SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY not set" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const rpcUrl = `${supabaseUrl}/rest/v1/rpc/update_matchup_winners_for_week`;
    const rpcRes = await fetch(rpcUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${serviceKey}`,
        apikey: serviceKey,
        Accept: "application/json",
      },
      body: JSON.stringify({ p_week_number: weekNumber }),
    });

    const text = await rpcRes.text();
    let result: unknown;
    try {
      result = text ? JSON.parse(text) : null;
    } catch {
      result = { raw: text };
    }

    if (!rpcRes.ok) {
      return new Response(
        JSON.stringify({ error: "RPC failed", result }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({
        ok: true,
        week_number: weekNumber,
        rows_updated: typeof result === "number" ? result : result,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("update-matchup-winners error", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : String(error) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
