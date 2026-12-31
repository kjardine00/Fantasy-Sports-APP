import { TABLES } from "@/lib/database/tables";
import { Matchup } from "@/lib/database/type-aliases";
import { Result, success, failure } from "@/lib/types";
import { findRow, findRows } from "@/lib/local-db/query";

export async function findByLeagueId(leagueId: string): Promise<Result<Matchup[]>> {
  const data = findRows<Matchup>(TABLES.MATCHUPS, (row) => row.league_id === leagueId).sort(
    (a, b) => a.week_number - b.week_number
  );
  return success(data);
}

export async function findById(matchupId: string): Promise<Result<Matchup>> {
  const data = findRow<Matchup>(TABLES.MATCHUPS, (row) => row.id === matchupId);
  if (!data) return failure("Matchup not found");
  return success(data);
}
