import { getCharacterData } from "@/lib/character-data";
import { EnrichedPlayer } from "@/lib/types/player_types";
import { getJerseyIcon, getPlayerIcon } from "@/lib/assets";
import { Player } from "@/lib/types/database_types";
import { RealTeams } from "@/lib/types/database_types";
import { Result, success, failure } from "@/lib/types";
import { find, findAll } from "../database/queries/players_queries";
import { findAll as findAllRealTeams } from "../database/queries/real_teams_queries";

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

  static async getAllRealTeams(): Promise<Result<RealTeams[]>> {
    const realTeams = await findAllRealTeams();
    if (realTeams.error || !realTeams.data) {
      return failure(realTeams.error || "Failed to fetch real teams");
    }
    return success(realTeams.data);
  }

  /**
   * Helper: Enrich a single player with character data and team info
   */
  private static enrichPlayer(
    player: Player,
    teams: RealTeams[]
  ): EnrichedPlayer {
    const characterData = getCharacterData(player.name);
    const team = teams.find((t) => t.id === player.team_id);

    return {
      id: player.id!,
      team_id: player.team_id,
      character_icon: getPlayerIcon(player.name) || player.icon || "",
      team_name: team?.name,
      team_jersey_icon: team?.name
        ? getJerseyIcon(team.name) || undefined
        : undefined,
      team_abbrev: undefined, // Add if you have this in RealTeams
      team_logo: team?.logo,
      ...characterData, // Spreads batting_stat_bar, pitching_stat_bar, etc.
      name: player.name,
    };
  }

  /**
   * Get enriched player data for a single player
   */
  static async getEnrichedPlayer(
    playerId: string
  ): Promise<Result<EnrichedPlayer>> {
    const playerResult = await this.getPlayerData(playerId);
    if (playerResult.error || !playerResult.data) {
      return failure(playerResult.error || "Failed to fetch player");
    }

    const teamsResult = await this.getAllRealTeams();
    const teams = teamsResult.data || [];

    const enriched = this.enrichPlayer(playerResult.data, teams);
    return success(enriched);
  }

  /**
   * Get enriched player data for multiple players (batch operation)
   */
  static async getEnrichedPlayers(
    playerIds: string[]
  ): Promise<Result<EnrichedPlayer[]>> {
    // Fetch all players
    const allPlayersResult = await this.getAllPlayers();
    if (allPlayersResult.error || !allPlayersResult.data) {
      return failure(allPlayersResult.error || "Failed to fetch players");
    }

    // Filter to requested IDs
    const players = allPlayersResult.data.filter(
      (p) => p.id && playerIds.includes(p.id)
    );

    // Fetch all teams once
    const teamsResult = await this.getAllRealTeams();
    const teams = teamsResult.data || [];

    // Enrich all players
    const enriched = players.map((player) => this.enrichPlayer(player, teams));

    return success(enriched);
  }
}
