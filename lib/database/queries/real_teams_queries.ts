import { createClient } from "@/lib/database/server";
import { TABLES } from "@/lib/database/tables";
import { Result, success, failure } from "@/lib/types";
import { RealTeam } from "@/lib/types";

export async function findAll() : Promise<Result<RealTeam[]>> {
    const supabase = await createClient();
    const { data, error } = await supabase.from(TABLES.REAL_TEAMS).select('*');
    if (error) {
        return failure(error.message);
    }
    return success(data);
}

export async function findByIds(teamIds: string[]): Promise<Result<RealTeam[]>> {
  if (teamIds.length === 0) {
    return success([]);
  }
  
  const supabase = await createClient();
  const { data, error } = await supabase
    .from(TABLES.REAL_TEAMS)
    .select("*")
    .in("id", teamIds);
  
  if (error) {
    return failure(error.message);
  }
  return success(data || []);
}