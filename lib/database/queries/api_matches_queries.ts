import { createServiceRoleClient } from "@/lib/database/server";
import { TABLES } from "@/lib/database/tables";
import { Result, success, failure } from "@/lib/types";
import type { ApiMatch, ApiMatchInsert } from "@/lib/types";

/**
 * Return all match UUIDs stored in api_matches (from external API).
 * Used by the dev data import tool to filter "Pull matches" so we only show matches not yet imported.
 * Service role to bypass RLS.
 */
export async function findAllMatchUuidsWithServiceRole(): Promise<
  Result<string[]>
> {
  const supabase = createServiceRoleClient();
  const { data, error } = await supabase
    .from(TABLES.API_MATCHES)
    .select("match_uuid");

  if (error) {
    return failure(error.message);
  }

  const uuids = (data ?? []).map((row: { match_uuid: string }) => row.match_uuid);
  return success(uuids);
}

/**
 * Upsert api_matches rows. match_uuid is the primary key; team1_id and team2_id
 * are the API team UUIDs (same as team1Id/team2Id from the external match API).
 * Service role for ingestion.
 */
export async function upsertManyWithServiceRole(
  rows: ApiMatchInsert[]
): Promise<Result<ApiMatch[]>> {
  if (rows.length === 0) {
    return success([]);
  }

  const supabase = createServiceRoleClient();
  const { data, error } = await supabase
    .from(TABLES.API_MATCHES)
    .upsert(rows, {
      onConflict: "match_uuid",
      ignoreDuplicates: false,
    })
    .select();

  if (error) {
    return failure(error.message);
  }

  return success((data ?? []) as ApiMatch[]);
}
