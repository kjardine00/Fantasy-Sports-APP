import { createClient } from "@/lib/database/server";
import { TABLES } from "@/lib/database/tables";
import { Week } from "@/lib/types";
import { Result, success, failure } from "@/lib/types";

// Emojis for logging : ❌ ✅ ⚠️ 💾
// ============== FIND ==============

export async function findWeek() : Promise<Result<Week>> {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from(TABLES.WEEKS)
        .select("*")
        .order("week_number", { ascending: false })
        .limit(1)
        .maybeSingle();

    if (error) {
        return failure(error.message || "❌ Failed to fetch week");
    }
    if (!data) {
        return failure("No week found");
    }
    return success(data);
}