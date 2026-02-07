import { createClient } from "@/lib/database/server";
import { TABLES } from "@/lib/database/tables";
import { Invite, InviteInsert } from "@/lib/types";
import { Result, success, failure } from "@/lib/types";

// ============== FIND ==============
export async function findById(inviteId: string): Promise<Result<Invite>> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from(TABLES.INVITES)
    .select("*")
    .eq("id", inviteId)
    .single();

  if (error) {
    return failure(error.message);
  }
  return success(data);
}

export async function findByLeagueId(
  leagueId: string
): Promise<Result<Invite[]>> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from(TABLES.INVITES)
    .select("*")
    .eq("league_id", leagueId);

  if (error) {
    return failure(error.message);
  }
  // Ensure data is always an array, even if Supabase returns null
  return success(data ?? []);
}

export async function findByToken(token: string): Promise<Result<Invite>> {
  const supabase = await createClient();
  console.log('[findByToken] Looking for token:', JSON.stringify(token), 'length:', token?.length, 'type:', typeof token);
  
  // First query WITHOUT .single() to see what we get
  const { data: listData, error: listError } = await supabase
    .from(TABLES.INVITES)
    .select("*")
    .eq("token", token);
  
  console.log('[findByToken] List query result:', { 
    rowCount: listData?.length ?? 0, 
    listError: listError?.message,
    tokens: listData?.map(d => d.token)
  });

  const { data, error } = await supabase
    .from(TABLES.INVITES)
    .select("*")
    .eq("token", token)
    .single();

  console.log('[findByToken] Single query result:', { data: !!data, error: error?.message, errorCode: error?.code });
  
  if (error) {
    return failure(error.message);
  }
  return success(data);
}

export async function findGenericByLeagueId(
  leagueId: string
): Promise<Result<Invite>> {
  const supabase = await createClient();
  const { data: invite, error } = await supabase
    .from(TABLES.INVITES)
    .select("*")
    .eq("league_id", leagueId)
    .eq("invite_type", "general")
    .eq("status", "pending")
    .single();

  if (error) {
    return failure(error.message);
  }
  return success(invite);
}

// ============== CREATE ==============
export async function create(invite: InviteInsert): Promise<Result<Invite>> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from(TABLES.INVITES)
    .insert({
      ...invite,
      created_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) {
    return failure(error.message);
  }
  return success(data);
}

// ============== UPDATE ==============
export async function update(invite: Invite): Promise<Result<Invite>> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from(TABLES.INVITES)
    .update(invite)
    .eq("id", invite.id)
    .select()
    .single();

  if (error) {
    return failure(error.message);
  }
  return success(data);
}

export async function deactivateByLeagueId(
  leagueId: string
): Promise<Result<Invite>> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from(TABLES.INVITES)
    .update({ status: "expired" })
    .eq("league_id", leagueId)
    .eq("invite_type", "general")
    .eq("status", "pending")
    .select();

  if (error) {
    return failure(error.message);
  }

  // Handle case where no rows were updated (no generic invite found)
  if (!data || (Array.isArray(data) && data.length === 0)) {
    return failure("No generic invite found to deactivate");
  }

  // Return the first updated invite (there should typically be only one generic invite per league)
  const deactivatedInvite = Array.isArray(data) ? data[0] : data;
  return success(deactivatedInvite);
}

// ============== DELETE ==============
export async function deleteById(inviteId: string): Promise<Result<boolean>> {
  const supabase = await createClient();
  const { error } = await supabase
    .from(TABLES.INVITES)
    .delete()
    .eq("id", inviteId);

  if (error) {
    return failure(error.message);
  }
  return success(true);
}


