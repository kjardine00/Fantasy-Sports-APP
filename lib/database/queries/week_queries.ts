import { createClient } from "@/lib/database/server";
import { TABLES } from "@/lib/database/tables";
import { Weeks } from "@/lib/types/database_types";
import { Result, success, failure } from "@/lib/types";

// Emojis for logging : ❌ ✅ ⚠️ 💾
// ============== FIND ==============

export async function findWeek() : Promise<Result<Weeks>> {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from(TABLES.WEEKS)
        .select("*")
        .order("week_number", { ascending: true })
        .single();

        if (error || !data) {
            return failure(error?.message || "❌ Failed to fetch week");
        }
        return success(data);
}