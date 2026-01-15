import { TABLES } from "@/lib/database/tables"; 
import { Matchup } from "@/lib/database/type-aliases";
import { Result, success, failure } from "@/lib/types";
import { createClient } from "@/lib/database/server";

// Emojis for logging : ❌ ✅ ⚠️ 💾

// ============== FIND ==============

export async function findByLeagueId(leagueId: string): Promise<Result<Matchup[]>> {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from(TABLES.MATCHUPS)
        .select("*")
        .eq("league_id", leagueId)
        .order("week_number", { ascending: true });

    if (error) {
        return failure(error.message);
    }
    return success(data ?? []);
}

export async function findById(matchupId: string): Promise<Result<Matchup>> {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from(TABLES.MATCHUPS)
        .select("*")
        .eq("id", matchupId)
        .single();

    if (error) {
        return failure(error.message);
    }
    return success(data);
}