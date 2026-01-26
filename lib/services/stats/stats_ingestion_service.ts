import { StatsApiClient, TeamStatsCharacter } from "./stats_api_client";
import { 
  upsertManyWithServiceRole, 
  findByCharacterIdsWithServiceRole
} from "@/lib/database/queries/players_queries";
import { upsertManyWithServiceRole as upsertManyWeekly, existsWithServiceRole } from "@/lib/database/queries/player_weekly_queries";
import { PlayerInsert, Player, PlayerWeeklyInsert } from "@/lib/types";
import { Result, success, failure } from "@/lib/types";
import { calculateWeekNumber } from "./week-calculator";

export class StatsIngestionService {
  private static transformCharacterToPlayer(character: TeamStatsCharacter, existingPlayer?: Player): PlayerInsert {
    const player: any = {
      // Only include id if we have an existing player (for updates)
      // For new players, let the database generate the UUID
      ...(existingPlayer?.id && { id: existingPlayer.id }),
      character_id: character.characterId, // Set character_id for lookup (snake_case in DB)
      name: character.characterName,
      season: 2, // Current season
      team_id: character.teamId,
      // Map all stat fields (using lowercase to match actual DB column names)
      singles: character.singles ?? null,
      doubles: character.doubles ?? null,
      triples: character.triples ?? null,
      homeruns: character.homeRuns ?? null,
      runsbattedin: character.runsBattedIn ?? null,
      walks: character.walks ?? null,
      runs: character.runs ?? null,
      steals: character.steals ?? null,
      strikeouts: character.strikeOuts ?? null,
      sacrificeflys: character.sacrificeFlys ?? null,
      earnedruns: character.earnedRuns ?? null,
      walksallowed: character.walksAllowed ?? null,
      hitsallowed: character.hitsAllowed ?? null,
      strikeoutspitching: character.strikeoutsPitching ?? null,
      wins: character.wins ?? null,
      inningspitched: character.inningsPitched ?? null,
      bigplays: character.bigPlays ?? null,
      // Additional stats
      successfulbunts: character.successfulBunts ?? null,
      walkshit: character.walksHit ?? null,
      gidp: character.gidp ?? null,
      battershit: character.battersHit ?? null,
      bobbles: character.bobbles ?? null,
      walljumps: character.wallJumps ?? null,
      updated_at: new Date().toISOString(),
    };

    return player as PlayerInsert;
  }

  /**
   * Check if API data is newer than what's in the database
   * Compares dateUpdated timestamps
   */
  private static isDataNew(apiDateUpdated: string, dbDateUpdated: string | null): boolean {
    if (!dbDateUpdated) return true; // No existing data, so it's new
    
    const apiDate = new Date(apiDateUpdated);
    const dbDate = new Date(dbDateUpdated);
    
    return apiDate > dbDate; // API data is newer
  }

  /**
   * Fetch and store cumulative stats, with optional test data override
   * @param testCharacters - Optional test data to use instead of fetching from API
   */
  static async fetchAndStoreCumulativeStats(
    testCharacters?: TeamStatsCharacter[]
  ): Promise<Result<{ stored: number; updated: number; skipped: number; deltasCalculated: number; newPlayersInserted: number; characters: TeamStatsCharacter[] }>> {
    try {
      let characters: TeamStatsCharacter[];
      
      if (testCharacters) {
        // Use provided test data instead of fetching from API
        characters = testCharacters;
      } else {
        // Normal flow: fetch from API
        const teamStats = await StatsApiClient.fetchTeamStats();
        characters = StatsApiClient.extractCharacters(teamStats);
      }
      
      if (characters.length === 0) {
        return failure("No characters found in API response");
      }

      // Always use character_id to find existing players (API doesn't provide UUIDs)
      const characterIds = characters
        .map(c => c.characterId)
        .filter((id): id is number => typeof id === 'number');
      
      const existingPlayersMap = new Map<number, Player>();
      
      if (characterIds.length > 0) {
        const existingPlayersResult = await findByCharacterIdsWithServiceRole(characterIds);
        if (existingPlayersResult.error) {
          return failure(`Failed to fetch existing players: ${existingPlayersResult.error}`);
        }
        
        const existingPlayers = existingPlayersResult.data || [];
        existingPlayers.forEach(p => {
          // Column is snake_case: character_id
          const charId = (p as any).character_id;
          if (charId) {
            existingPlayersMap.set(charId, p);
          }
        });
      }

      // Process each character: prepare player data and track which need weekly entries
      const playersToUpsert: PlayerInsert[] = [];
      const characterToWeeklyData: Map<number, { character: TeamStatsCharacter; existingPlayer?: Player; weekNumber: number }> = new Map();
      let skipped = 0;
      let deltasCalculated = 0;
      let newPlayersInserted = 0;

      for (const character of characters) {
        // Find existing player by characterId
        const existingPlayer = existingPlayersMap.get(character.characterId);
        
        // Check if data is new by comparing dateUpdated
        const isNew = !existingPlayer || 
          this.isDataNew(character.dateUpdated, existingPlayer.updated_at || null);
        
        if (!isNew) {
          skipped++;
          continue;
        }

        // Transform to new player data
        const newPlayerData = this.transformCharacterToPlayer(character, existingPlayer);
        
        // Determine week number from dateUpdated
        const weekNumber = calculateWeekNumber(character.dateUpdated);
        
        // Track characters that need weekly entries (we'll create these after getting UUIDs from DB)
        if (weekNumber) {
          characterToWeeklyData.set(character.characterId, {
            character,
            existingPlayer,
            weekNumber,
          });
        }
        
        // Add to players to upsert (will update cumulative stats)
        playersToUpsert.push(newPlayerData);
      }

      // Step 1: Insert/update players table first to get UUIDs for new players
      if (playersToUpsert.length === 0) {
        return success({
          stored: 0,
          updated: 0,
          skipped,
          deltasCalculated: 0,
          newPlayersInserted: 0,
          characters,
        });
      }

      const result = await upsertManyWithServiceRole(playersToUpsert);
      
      if (result.error) {
        return failure(result.error);
      }

      // Step 2: Create a map of character_id -> Player (with UUID) from the returned data
      const characterIdToPlayerMap = new Map<number, Player>();
      for (const player of result.data || []) {
        if (player.character_id) {
          characterIdToPlayerMap.set(player.character_id, player);
        }
      }

      // Step 3: Create player_weekly entries using the UUIDs from the database
      const weeklyStatsToUpsert: PlayerWeeklyInsert[] = [];
      
      for (const [characterId, weeklyData] of characterToWeeklyData.entries()) {
        const player = characterIdToPlayerMap.get(characterId);
        if (!player) {
          console.error(`Could not find player with character_id ${characterId} after insertion`);
          continue;
        }

        const playerUuid = player.id;
        const { character, existingPlayer, weekNumber } = weeklyData;

        // Check if a player_weekly record already exists for this week
        const weeklyExistsResult = await existsWithServiceRole(playerUuid, weekNumber);
        if (weeklyExistsResult.error) {
          console.error(`Failed to check if weekly record exists: ${weeklyExistsResult.error}`);
          continue;
        }
        const weeklyRecordExists = weeklyExistsResult.data;

        if (existingPlayer && weeklyRecordExists) {
          // Existing player with existing weekly record: Calculate delta and update
          const newPlayerData = this.transformCharacterToPlayer(character, existingPlayer);
          const delta = this.calculateWeeklyDelta(existingPlayer, newPlayerData);
          const weeklyStats = this.transformDeltaToPlayerWeekly(playerUuid, weekNumber, delta);
          weeklyStatsToUpsert.push(weeklyStats);
          deltasCalculated++;
        } else {
          // New player OR existing player without weekly record: Store cumulative stats as baseline
          const newPlayerData = existingPlayer 
            ? this.transformCharacterToPlayer(character, existingPlayer)
            : this.transformCharacterToPlayer(character);
          const initialWeeklyStats = this.transformCumulativeToPlayerWeekly(playerUuid, weekNumber, newPlayerData);
          weeklyStatsToUpsert.push(initialWeeklyStats);
          if (!existingPlayer) {
            newPlayersInserted++;
          }
        }
      }

      // Step 4: Store weekly stats in player_weekly table
      if (weeklyStatsToUpsert.length > 0) {
        const weeklyResult = await upsertManyWeekly(weeklyStatsToUpsert);
        if (weeklyResult.error) {
          return failure(`Failed to store weekly stats: ${weeklyResult.error}`);
        }
      }

      return success({
        stored: result.data?.length || 0,
        updated: result.data?.length || 0,
        skipped,
        deltasCalculated,
        newPlayersInserted,
        characters,
      });
    } catch (error) {
      return failure(error instanceof Error ? error.message : "Unknown error");
    }
  }

  /**
   * Calculate weekly delta between old and new stats
   */
  private static calculateWeeklyDelta(
    oldStats: Player | null,
    newStats: PlayerInsert
  ): Record<string, number | null> {
    if (!oldStats) {
      // First time - no delta to calculate, all stats are new
      return {};
    }

    const delta: Record<string, number | null> = {};

    // Use lowercase field names to match actual DB column names
    const statFields = [
      "singles", "doubles", "triples", "homeruns",
      "runsbattedin", "walks", "runs", "steals",
      "strikeouts", "sacrificeflys",
      "earnedruns", "walksallowed", "hitsallowed",
      "strikeoutspitching", "wins", "inningspitched",
      "bigplays",
      "successfulbunts", "walkshit", "gidp",
      "battershit", "bobbles", "walljumps",
    ];

    for (const field of statFields) {
      // Read from snake_case fields (DB uses snake_case)
      const oldValue = (oldStats as any)[field] ?? 0;
      // newStats also uses snake_case (from transformCharacterToPlayer)
      const newValue = (newStats as any)[field] ?? 0;
      delta[field] = newValue - oldValue;
    }

    return delta;
  }

  /**
   * Transform cumulative stats into PlayerWeeklyInsert format for new players (week 1 baseline)
   */
  private static transformCumulativeToPlayerWeekly(
    playerUuid: string,
    weekNumber: number,
    playerData: PlayerInsert
  ): PlayerWeeklyInsert {
    // For new players, use cumulative stats directly (not deltas)
    return {
      player_id: playerUuid,
      week_number: weekNumber,
      // Stat values from cumulative stats (full values, not deltas)
      singles: playerData.singles ?? null,
      doubles: playerData.doubles ?? null,
      triples: playerData.triples ?? null,
      homeruns: playerData.homeruns ?? null,
      runsbattedin: playerData.runsbattedin ?? null,
      walks: playerData.walks ?? null,
      runs: playerData.runs ?? null,
      steals: playerData.steals ?? null,
      strikeouts: playerData.strikeouts ?? null,
      sacrificeflys: playerData.sacrificeflys ?? null,
      earnedruns: playerData.earnedruns ?? null,
      walksallowed: playerData.walksallowed ?? null,
      hitsallowed: playerData.hitsallowed ?? null,
      strikeoutspitching: playerData.strikeoutspitching ?? null,
      wins: playerData.wins ?? null,
      outspitched: playerData.inningspitched ? playerData.inningspitched * 3 : null, // Convert innings to outs
      bigplays: playerData.bigplays ?? null,
      successfulbunts: playerData.successfulbunts ?? null,
      walkshit: playerData.walkshit ?? null,
      gidp: playerData.gidp ?? null,
      battershit: playerData.battershit ?? null,
      bobbles: playerData.bobbles ?? null,
      walljumps: playerData.walljumps ?? null,
      // Scores will be calculated later (default to 0)
      hitter_score: 0,
      pitching_score: 0,
      fielder_points: 0,
      total_points: 0,
    };
  }

  /**
   * Transform delta stats to PlayerWeeklyInsert format
   */
  private static transformDeltaToPlayerWeekly(
    playerUuid: string, // UUID from players table
    weekNumber: number,
    delta: Record<string, number | null>
  ): PlayerWeeklyInsert {
    // Note: Using 'any' because database types may be outdated
    // The actual schema has individual stat columns (see migration)
    return {
      player_id: playerUuid,
      week_number: weekNumber,
      // Stat deltas (weekly changes) - using lowercase to match actual DB column names
      singles: delta.singles ?? null,
      doubles: delta.doubles ?? null,
      triples: delta.triples ?? null,
      homeruns: delta.homeruns ?? null,
      runsbattedin: delta.runsbattedin ?? null,
      walks: delta.walks ?? null,
      runs: delta.runs ?? null,
      steals: delta.steals ?? null,
      strikeouts: delta.strikeouts ?? null,
      sacrificeflys: delta.sacrificeflys ?? null,
      earnedruns: delta.earnedruns ?? null,
      walksallowed: delta.walksallowed ?? null,
      hitsallowed: delta.hitsallowed ?? null,
      strikeoutspitching: delta.strikeoutspitching ?? null,
      wins: delta.wins ?? null,
      outspitched: delta.inningspitched ? delta.inningspitched * 3 : null, // Convert innings to outs
      bigplays: delta.bigplays ?? null,
      successfulbunts: delta.successfulbunts ?? null,
      walkshit: delta.walkshit ?? null,
      gidp: delta.gidp ?? null,
      battershit: delta.battershit ?? null,
      bobbles: delta.bobbles ?? null,
      walljumps: delta.walljumps ?? null,
      // Scores will be calculated later (default to 0)
      hitter_score: 0,
      pitching_score: 0,
      fielder_points: 0,
      total_points: 0,
    };
  }
}
