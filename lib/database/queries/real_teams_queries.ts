import { TABLES } from "@/lib/database/tables";
import { Result, success } from "@/lib/types";
import { RealTeam } from "@/lib/types";
import { findRows, tableRows } from "@/lib/local-db/query";

export async function findAll(): Promise<Result<RealTeam[]>> {
  return success(tableRows<RealTeam>(TABLES.REAL_TEAMS));
}

export async function findByIds(teamIds: string[]): Promise<Result<RealTeam[]>> {
  if (teamIds.length === 0) {
    return success([]);
  }
  const idSet = new Set(teamIds);
  return success(findRows<RealTeam>(TABLES.REAL_TEAMS, (row) => idSet.has(row.id)));
}

export async function findByApiUuids(apiUuids: string[]): Promise<Result<RealTeam[]>> {
  const filtered = apiUuids.filter(Boolean);
  if (filtered.length === 0) {
    return success([]);
  }
  const idSet = new Set(filtered);
  return success(
    findRows<RealTeam>(
      TABLES.REAL_TEAMS,
      (row) => !!row.api_uuid && idSet.has(row.api_uuid)
    )
  );
}
