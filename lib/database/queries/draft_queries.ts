import { createClient } from "@/lib/database/server";
import { TABLES } from "@/lib/database/tables";
import { Result, success, failure } from "@/lib/types";
import { Draft, DraftInsert } from "@/lib/types";

export async function find(draftId: string) : Promise<Result<Draft>> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from(TABLES.DRAFTS)
    .select("*")
    .eq("id", draftId)
    .single();

  if (error || !data) {
    return failure(error?.message || "❌ Failed to fetch draft");
  }
  return success(data);
}

export async function create(draft: DraftInsert) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from(TABLES.DRAFTS)
    .insert({
      ...draft,
      created_at: new Date().toISOString(),
    })
    .select()
    .single();

  return { data, error };
}

export async function findById(draftId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from(TABLES.DRAFTS)
    .select("*")
    .eq("id", draftId)
    .single();

  return { data, error };
}

export async function findReadyToStart() {
    const supabase = await createClient();

    const { data: draftsToStart, error } = await supabase
    .from(TABLES.DRAFTS)
    .select("id, league_id")
    .eq("status", "not_started")
    .not("scheduled_start", "is", null)
    .lte("scheduled_start", new Date().toISOString());

    return { draftsToStart, error };
}

export async function findByLeagueId(leagueId: string) : Promise<Result<Draft>> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from(TABLES.DRAFTS)
    .select("*")
    .eq("league_id", leagueId)
    .maybeSingle();

  if (error) {
    return failure(error.message);
  }
  if (!data) {
    return failure("Draft not found");
  }
  return success(data);
}

export async function findActive(leagueId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from(TABLES.DRAFTS)
    .select("*")
    .eq("league_id", leagueId)
    .eq("status", "in_progress")
    .maybeSingle();

  return { data, error };
}

// TODO: Consider if startDraft and endDraft should be in service layer as they contain business logic
export async function update(draftId: string, updates: Partial<Draft>) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from(TABLES.DRAFTS)
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq("id", draftId)
    .select()
    .maybeSingle(); // Use maybeSingle() instead of single() to handle 0 rows gracefully

  return { data, error };
}

// TODO: This is business logic, consider moving to service layer
export async function start(draftId: string, firstUserId: string, pickDeadline: string) {
  const supabase = await createClient();
  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from(TABLES.DRAFTS)
    .update({
      status: "in_progress",
      scheduled_start: now, // Update scheduled_start to current time when starting early (satisfies valid_times constraint: started_at >= scheduled_start)
      started_at: now, // Set started_at to current time
      current_user_id: firstUserId,
      pick_deadline: pickDeadline,
      updated_at: now,
    })
    .eq("id", draftId)
    .select()
    .single();

  return { data, error };
}

// TODO: This is business logic, consider moving to service layer
export async function end(draftId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from(TABLES.DRAFTS)
    .update({
      status: "completed",
      ended_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", draftId)
    .select()
    .single();

  return { data, error };
}

export async function updateScheduledStart(draftId: string, newScheduledStart: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from(TABLES.DRAFTS)
    .update({
      scheduled_start: newScheduledStart,
      updated_at: new Date().toISOString(),
    })
    .eq("id", draftId)
    .select()
    .single();

    return { data, error };
}