import { Result, success, failure } from "@/lib/types";
import { findWeek } from "@/lib/database/queries/week_queries";
import { weeks } from "@/lib/types/database_types";

// Emojis for logging : ❌ ✅ ⚠️ 💾s

export class TeamService {
    static async getWeek() : Promise<Result<weeks>> {
        const result = await findWeek();
        if (result.error || !result.data) {
            console.error("❌ Failed to fetch week: " + result.error);
            return failure(result.error || "Failed to fetch week");
        }
        return success(result.data);
    }
}