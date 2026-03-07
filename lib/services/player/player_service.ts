import { getCharacterData } from "@/lib/constants/character-data";
import { EnrichedPlayer, EnrichedRosterPlayer } from "@/lib/types/player_types";
import { getJerseyIcon, getPlayerIcon } from "@/lib/constants/assets";
import { getRealTeamLogo } from "@/lib/constants/real-team-assets";
import { Player, Roster, RealTeam } from "@/lib/types";
import { Result, success, failure } from "@/lib/types";
import { find, findAll, findByIds, findByIdsWithTeams } from "../../database/queries/players_queries";
import { findAll as findAllRealTeams, findByIds as findRealTeamsByIds } from "../../database/queries/real_teams_queries";

export class PlayerService {
  static async getPlayerData(playerId: string): Promise<Result<Player>> {
    const player = await find(playerId);
    if (player.error || !player.data) {
      return failure(player.error || "Failed to fetch player");
    }
    return success(player.data);
  }

  static async getAllPlayers(): Promise<Result<Player[]>> {
    const players = await findAll();
    if (players.error || !players.data) {
      return failure(players.error || "Failed to fetch players");
    }
    return success(players.data);
  }

  static async getAllRealTeams(): Promise<Result<RealTeam[]>> {
    const realTeams = await findAllRealTeams();
    if (realTeams.error || !realTeams.data) {
      return failure(realTeams.error || "Failed to fetch real teams");
    }
    return success(realTeams.data);
  }

  /**
   * Helper: Enrich a single player with character data and team info.
   * team_name comes from real_teams.name (Supabase real_teams table).
   * Names must match lib/constants/real-team-assets.ts keys for logos/icons to resolve.
   */
  private static enrichPlayer(
    player: Player,
    teams: RealTeam[]
  ): EnrichedPlayer {
    const characterData = getCharacterData(player.name);
    const team = teams.find((t) => t.id === player.team_id);

    return {
      id: player.id!,
      team_id: player.team_id || "",
      character_icon: getPlayerIcon(player.name) || "",
      team_name: team?.name,
      team_jersey_icon: team?.name
        ? getJerseyIcon(team.name) || undefined
        : undefined,
      team_abbrev: undefined, // Add if you have this in RealTeam
      team_logo: team?.name ? getRealTeamLogo(team.name) ?? undefined : undefined,
      ...characterData, // Spreads batting_stat_bar, pitching_stat_bar, etc.
      name: player.name,
      nickname: player.nickname ?? null,
    };
  }

  /**
   * Get enriched player data for multiple players (batch operation)
   * OPTIMIZED: Single query with join to real_teams (2 queries → 1 query)
   */
  static async getEnrichedPlayers(
    playerIds: string[]
  ): Promise<Result<EnrichedPlayer[]>> {
    if (playerIds.length === 0) {
      return success([]);
    }

    // Single query with join to real_teams
    const playersResult = await findByIdsWithTeams(playerIds);
    if (playersResult.error || !playersResult.data) {
      return failure(playersResult.error || "Failed to fetch players");
    }

    // Transform the joined data structure
    // Supabase returns real_teams as a single object (many-to-one relationship)
    const enriched = playersResult.data.map((playerWithTeam: any) => {
      // Extract the team from the joined data
      // real_teams can be null or a single object (many-to-one relationship)
      const team = Array.isArray(playerWithTeam.real_teams) 
        ? playerWithTeam.real_teams[0] || null
        : playerWithTeam.real_teams || null;
      
      // Create a Player object without the real_teams property
      const { real_teams, ...player } = playerWithTeam;
      
      // Enrich with the team data
      return this.enrichPlayer(player as Player, team ? [team] : []);
    });

    return success(enriched);
  }
  
  static async enrichRosterData(roster: Roster[]) : Promise<Result<EnrichedRosterPlayer[]>> {
    const playerIds = [...new Set(
      roster
        .map(r => r.player_id)
        .filter((id): id is string => id !== null)
    )];

    const enrichedResult = await this.getEnrichedPlayers(playerIds);
    if (enrichedResult.error || !enrichedResult.data) {
      return failure(enrichedResult.error || "Failed to fetch enriched players");
    }
    const enrichedMap = new Map(enrichedResult.data.map((p) => [p.id, p]))

    return success(roster.map(roster => {
      const player = roster.player_id ? enrichedMap.get(roster.player_id) : null;
      return {
        ...roster,
        player: player ? player : null
      }
    }))
  }
}
