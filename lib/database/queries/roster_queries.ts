import { createClient } from '@/lib/database/server'
import { TABLES } from '@/lib/database/tables'
import { Roster, Player } from '@/lib/types/database_types'
import { Result, failure, success } from '@/lib/types'

export async function findByTeam(user_id: string, league_id: string): Promise<Result<Roster[]>> {
    const supabase = await createClient()
    const { data, error } = await supabase
        .from(TABLES.ROSTERS)
        .select('*')
        .eq('user_id', user_id)
        .eq('league_id', league_id)
        

    if (error) {
        return failure(error.message);
    }
    return success(data ?? []);
}

export async function findTeamByLeagueIdAndUserId(leagueId: string, userId: string) : Promise<Result<Roster[]>> {
    const supabase = await createClient();
    const { data, error } = await supabase
    .from(TABLES.ROSTERS)
    .select('*')
    .eq('league_id', leagueId)
    .eq('user_id', userId)

    if (error) {
        return failure(error.message);
    }
    return success(data ?? []);
}

export async function updateRosterEntries(
  updates: Array<{ id: string; player_id: string | null; slot_role: string; slot_number: number | null }>
): Promise<Result<Roster[]>> {
  const supabase = await createClient();
  
  // Use Promise.all to update all entries in parallel
  const updatePromises = updates.map(update =>
    supabase
      .from(TABLES.ROSTERS)
      .update({
        player_id: update.player_id,
        slot_role: update.slot_role,
        slot_number: update.slot_number,
        updated_at: new Date().toISOString(),
      })
      .eq('id', update.id)
      .select()
      .single()
  );

  const results = await Promise.all(updatePromises);
  
  // Check for errors
  const errors = results.filter(r => r.error);
  if (errors.length > 0) {
    return failure(errors[0].error?.message || "Failed to update roster entries");
  }

  const updatedRosters = results.map(r => r.data).filter(Boolean) as Roster[];
  return success(updatedRosters);
}