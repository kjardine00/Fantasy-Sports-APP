console.info('draft-auto-pick starting');
Deno.serve(async (req: Request) => {
  try {
    const body = await req.json().catch(() => ({}));
    const draft_id = body.draft_id || (new URL(req.url).searchParams.get('draft_id'));
    const caller_id = body.caller_id || (new URL(req.url).searchParams.get('caller_id')) || null;
    if (!draft_id) return new Response(JSON.stringify({ error: 'draft_id required' }), { status: 400 });

    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!supabaseUrl || !serviceKey) return new Response(JSON.stringify({ error: 'SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY not set' }), { status: 500 });

    const rpcUrl = `${supabaseUrl}/rest/v1/rpc/auto_pick`;
    const payload = { p_draft_id: draft_id, p_caller: caller_id };

    const rpcRes = await fetch(rpcUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${serviceKey}`,
        'apikey': serviceKey,
        'Accept': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const text = await rpcRes.text();
    let json;
    try { json = JSON.parse(text); } catch (e) { json = { raw: text }; }

    const status = rpcRes.ok ? 200 : 500;
    return new Response(JSON.stringify({ status: status, result: json }), { status });
  } catch (error) {
    console.error('Edge function error', error);
    return new Response(JSON.stringify({ error: error.message || String(error) }), { status: 500 });
  }
});