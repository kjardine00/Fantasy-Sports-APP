"use server";

import { requireAuth } from "../contexts/UserContext";
import { TeamService } from "../services/team/team_service";
import { Result } from "../types";
import { Roster } from "../types/database_types";

export async function updateRosterAction(
  updates: Array<{
    id: string;
    player_id: string | null;
    slot_role: string;
    slot_number: number | null;
  }>
): Promise<Result<Roster[]>> {
  // Require authentication
  await requireAuth();

  // console.log("pre db transaction updates: ", updates);

  const result = await TeamService.updateRoster(updates);
  if (result.error || !result.data) {
    console.error("Failed to update roster:", result.error);
    return result;
  }

  // console.log("post db transaction result: ", result.data);

  return result;
}
