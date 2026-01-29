import { TABLES } from "@/lib/database/tables";
import { createClient } from "@/lib/database/server";
import type { Trade, TradeInsert } from "@/lib/types";
import { Result, success, failure } from "@/lib/types";

// Emojis for logging : ❌ ✅ ⚠️ 💾

// ============== FIND ==============

export async function findById(tradeId: string): Promise<Result<Trade>> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from(TABLES.TRADES)
    .select("*")
    .eq("id", tradeId)
    .single();

  if (error) {
    return failure(error.message);
  }
  return success(data);
}

export async function findByLeagueId(
  leagueId: string
): Promise<Result<Trade[]>> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from(TABLES.TRADES)
    .select("*")
    .eq("league_id", leagueId)
    .order("created_at", { ascending: false });

  if (error) {
    return failure(error.message);
  }
  return success(data ?? []);
}

export async function findByUserId(
  leagueId: string,
  userId: string
): Promise<Result<Trade[]>> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from(TABLES.TRADES)
    .select("*")
    .eq("league_id", leagueId)
    .or(`from_user_id.eq.${userId},to_user_id.eq.${userId}`)
    .order("created_at", { ascending: false });

  if (error) {
    return failure(error.message);
  }
  return success(data ?? []);
}

// ============== CREATE ==============

export async function create(trade: TradeInsert): Promise<Result<Trade>> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from(TABLES.TRADES)
    .insert({
      ...trade,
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

export async function update(trade: Trade): Promise<Result<Trade>> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from(TABLES.TRADES)
    .update(trade)
    .eq("id", trade.id)
    .select()
    .single();

  if (error) {
    return failure(error.message);
  }
  return success(data);
}

