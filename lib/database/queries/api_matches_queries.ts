import { TABLES } from "@/lib/database/tables";
import { Result, success } from "@/lib/types";
import type { ApiMatch, ApiMatchInsert } from "@/lib/types";
import { tableRows, upsertRow } from "@/lib/local-db/query";

export async function findAllMatchUuidsWithServiceRole(): Promise<Result<string[]>> {
  return success(tableRows<ApiMatch>(TABLES.API_MATCHES).map((row) => row.match_uuid));
}

export async function upsertManyWithServiceRole(
  rows: ApiMatchInsert[]
): Promise<Result<ApiMatch[]>> {
  if (rows.length === 0) return success([]);
  const saved = rows.map((row) =>
    upsertRow<ApiMatch>(
      TABLES.API_MATCHES,
      row as ApiMatch,
      (existing) => existing.match_uuid === row.match_uuid
    )
  );
  return success(saved);
}
