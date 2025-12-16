import { Result, success, failure } from "@/lib/types";
import { findWeek } from "@/lib/database/queries/week_queries";
import { Weeks, Roster } from "@/lib/types/database_types";
import { findTeamByLeagueIdAndUserId } from "@/lib/database/queries/roster_queries";

// Emojis for logging : ❌ ✅ ⚠️ 💾s

export class TeamService {
  static async getWeek(): Promise<Result<Weeks>> {
    const result = await findWeek();
    if (result.error || !result.data) {
      console.error("❌ Failed to fetch week: " + result.error);
      return failure(result.error || "Failed to fetch week");
    }
    return success(result.data);
  }

  static async getRoster(
    leagueId: string,
    userId: string
  ): Promise<Result<Roster[]>> {
    const result = await findTeamByLeagueIdAndUserId(leagueId, userId);
    if (result.error || !result.data) {
      console.error("❌ Failed to fetch roster: " + result.error);
      return failure(result.error || "Failed to fetch roster");
    }
    return success(result.data);
  }
}
