"use server";

import { requireAuth } from "../contexts/UserContext";
import { TeamService } from "../services/team/team_service";
import { Result } from "../types";
import { Roster } from "../types/database_types";

export async function updateRosterAction(
  updates: Array<{ id: string; player_id: string | null; slot_role: string; slot_number: number | null }>
): Promise<Result<Roster[]>> {
  // Require authentication
  await requireAuth();
  
  const result = await TeamService.updateRoster(updates);
  if (result.error || !result.data) {
    console.error("Failed to update roster:", result.error);
    return result;
  }
  
  return result;
}

