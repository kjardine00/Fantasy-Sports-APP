import { Result, success, failure, Trade, TradeInsert } from "@/lib/types";
import {
  create as createTradeRecord,
  findById,
  findByLeagueId,
  findByUserId,
  update,
} from "@/lib/database/queries/trades_queries";
import { findByIds } from "@/lib/database/queries/players_queries";
import { findAll as findAllLeagueMembers } from "@/lib/database/queries/leagues_members_queries";

// Emojis for logging : ❌ ✅ ⚠️ 💾

/** Enriched pending trade row for UI (matches TradesModal PendingTradeRow). */
export interface PendingTradeEnriched {
  tradeId: string;
  ourPlayer: { player_name: string; player_team: string };
  theirPlayer: { player_name: string; player_team: string };
  otherTeamName: string;
  /** True when the current user proposed this trade (they are from_user_id). */
  proposedByMe: boolean;
  ourTeamIconUrl?: string | null;
  theirTeamIconUrl?: string | null;
}

export class TradeService {
  static async createTradeProposal(params: {
    leagueId: string;
    fromUserId: string;
    toUserId: string;
    fromPlayerId: string;
    toPlayerId: string;
  }): Promise<Result<Trade>> {
    const tradeInsert: TradeInsert = {
      league_id: params.leagueId,
      from_user_id: params.fromUserId,
      to_user_id: params.toUserId,
      from_player_id: params.fromPlayerId,
      to_player_id: params.toPlayerId,
      status: "pending",
    };

    const result = await createTradeRecord(tradeInsert);
    if (result.error || !result.data) {
      console.error("❌ Failed to create trade proposal:", result.error);
      return failure(result.error || "Failed to create trade proposal");
    }

    return success(result.data);
  }

  static async getTrade(tradeId: string): Promise<Result<Trade>> {
    const result = await findById(tradeId);
    if (result.error || !result.data) {
      return failure(result.error || "Trade not found");
    }
    return success(result.data);
  }

  static async getTradesForLeague(leagueId: string): Promise<Result<Trade[]>> {
    const result = await findByLeagueId(leagueId);
    if (result.error || !result.data) {
      return failure(result.error || "Failed to fetch trades for league");
    }
    return success(result.data);
  }

  static async getTradesForUser(params: {
    leagueId: string;
    userId: string;
  }): Promise<Result<Trade[]>> {
    const result = await findByUserId(params.leagueId, params.userId);
    if (result.error || !result.data) {
      return failure(result.error || "Failed to fetch trades for user");
    }
    return success(result.data);
  }

  /**
   * Fetch pending trades for the user in a league, enriched with player names/teams and league member team names/icons.
   */
  static async getPendingTradesEnrichedForUser(params: {
    leagueId: string;
    userId: string;
  }): Promise<Result<PendingTradeEnriched[]>> {
    const { leagueId, userId } = params;

    const tradesResult = await findByUserId(leagueId, userId);
    if (tradesResult.error || !tradesResult.data) {
      return failure(tradesResult.error || "Failed to fetch trades for user");
    }

    const pending = tradesResult.data.filter((t) => t.status === "pending");
    if (pending.length === 0) {
      return success([]);
    }

    const playerIds = [
      ...new Set(pending.flatMap((t) => [t.from_player_id, t.to_player_id])),
    ];
    const playersResult = await findByIds(playerIds);
    if (playersResult.error || !playersResult.data) {
      return failure(playersResult.error || "Failed to fetch players");
    }
    const playersById = new Map(playersResult.data.map((p) => [p.id, p]));

    const membersResult = await findAllLeagueMembers(leagueId);
    if (membersResult.error || !membersResult.data) {
      return failure(membersResult.error || "Failed to fetch league members");
    }
    const memberByUserId = new Map(
      membersResult.data.map((m) => [m.user_id, m])
    );

    const ourMember = memberByUserId.get(userId);
    const enriched: PendingTradeEnriched[] = pending.map((t) => {
      const isWeFrom = t.from_user_id === userId;
      const fromPlayer = playersById.get(t.from_player_id);
      const toPlayer = playersById.get(t.to_player_id);
      const ourPlayer = isWeFrom ? fromPlayer : toPlayer;
      const theirPlayer = isWeFrom ? toPlayer : fromPlayer;
      const otherUserId = isWeFrom ? t.to_user_id : t.from_user_id;
      const otherMember = memberByUserId.get(otherUserId);

      return {
        tradeId: t.id,
        ourPlayer: {
          player_name: ourPlayer?.name ?? "",
          player_team: ourPlayer?.team ?? "",
        },
        theirPlayer: {
          player_name: theirPlayer?.name ?? "",
          player_team: theirPlayer?.team ?? "",
        },
        otherTeamName: otherMember?.team_name ?? "Team",
        proposedByMe: isWeFrom,
        ourTeamIconUrl: ourMember?.team_icon ?? null,
        theirTeamIconUrl: otherMember?.team_icon ?? null,
      };
    });

    return success(enriched);
  }

  /**
   * Deny a pending trade. Only the recipient (to_user_id) can deny.
   * Sets status = 'denied' and completed_at = now().
   */
  static async denyTrade(params: {
    tradeId: string;
    userId: string;
  }): Promise<Result<Trade>> {
    const { tradeId, userId } = params;

    const found = await findById(tradeId);
    if (found.error || !found.data) {
      return failure(found.error || "Trade not found");
    }

    const trade = found.data;
    if (trade.status !== "pending") {
      return failure("Trade is not pending");
    }
    if (trade.to_user_id !== userId) {
      return failure("Only the recipient can deny this trade");
    }

    const updated: Trade = {
      ...trade,
      status: "denied",
      completed_at: new Date().toISOString(),
    };
    return update(updated);
  }

  /**
   * Retract a pending trade (cancel proposal). Only the proposer (from_user_id) can retract.
   * Sets status = 'retracted' and completed_at = now().
   */
  static async retractTrade(params: {
    tradeId: string;
    userId: string;
  }): Promise<Result<Trade>> {
    const { tradeId, userId } = params;

    const found = await findById(tradeId);
    if (found.error || !found.data) {
      return failure(found.error || "Trade not found");
    }

    const trade = found.data;
    if (trade.status !== "pending") {
      return failure("Trade is not pending");
    }
    if (trade.from_user_id !== userId) {
      return failure("Only the proposer can retract this trade");
    }

    const updated: Trade = {
      ...trade,
      status: "retracted",
      completed_at: new Date().toISOString(),
    };
    return update(updated);
  }
}

