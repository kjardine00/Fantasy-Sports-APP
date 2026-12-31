import { TABLES } from "@/lib/database/tables";
import { Profile, ProfileInsert } from "@/lib/types";
import { Result, failure, success } from "@/lib/types";
import { findRow, findRows, insertRow } from "@/lib/local-db/query";

export async function create(profile: ProfileInsert): Promise<Result<Profile>> {
  try {
    const data = insertRow<Profile>(TABLES.PROFILES, profile as Profile);
    return success(data);
  } catch (error) {
    return failure(error instanceof Error ? error.message : "Failed to create profile");
  }
}

export async function findByAuthId(authId: string): Promise<Result<Profile>> {
  const data = findRow<Profile>(TABLES.PROFILES, (row) => row.auth_id === authId);
  if (!data) {
    return failure("Profile not found");
  }
  return success(data);
}

export async function findByAuthIds(authIds: string[]): Promise<Result<Profile[]>> {
  if (authIds.length === 0) {
    return success([]);
  }
  const idSet = new Set(authIds);
  return success(findRows<Profile>(TABLES.PROFILES, (row) => idSet.has(row.auth_id)));
}
