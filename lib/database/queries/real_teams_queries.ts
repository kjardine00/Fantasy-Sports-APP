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