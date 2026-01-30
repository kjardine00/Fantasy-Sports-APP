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
import {
  findTeamByLeagueIdAndUserIdServiceRole,
  insertRosterRowServiceRole,
  updateRosterPlayerIdServiceRole,
} from "@/lib/database/queries/roster_queries";
import { findWeek } from "@/lib/database/queries/week_queries";
import {
  findByTeamServiceRole as findRosterSnapshotsByTeamServiceRole,
  isWeekLocked,
  deleteOneServiceRole as deleteRosterSnapshotOneServiceRole,
  upsertRosterSnapshotsServiceRole,
} from "@/lib/database/queries/roster_snapshots_queries";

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

  /**
   * Accept a pending trade. Only the recipient (to_user_id) can accept.
   * 1) Swaps player_id on the two roster rows (rosters table).
   * 2) For roster_snapshots: applies swap for all weeks where week_number >= effective_week
   *    (effective_week = current week if not locked, else current week + 1).
   * 3) Sets trade status = 'accepted', completed_at = now().
   */
  static async acceptTrade(params: {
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
      return failure("Only the recipient can accept this trade");
    }

    const leagueId = trade.league_id;
    const fromUserId = trade.from_user_id;
    const toUserId = trade.to_user_id;
    const fromPlayerId = trade.from_player_id;
    const toPlayerId = trade.to_player_id;

    // Current week and effective week (first week we're allowed to modify)
    const weekResult = await findWeek();
    if (weekResult.error || !weekResult.data) {
      return failure(weekResult.error || "Failed to get current week");
    }
    const currentWeekNumber = weekResult.data.week_number;
    const lockedResult = await isWeekLocked(leagueId, currentWeekNumber);
    if (lockedResult.error) {
      return failure(lockedResult.error);
    }
    const effectiveWeek =
      lockedResult.data === true ? currentWeekNumber + 1 : currentWeekNumber;

    // 1) Swap rosters table (service role so we can read/update both users' rosters)
    const fromRosterResult = await findTeamByLeagueIdAndUserIdServiceRole(leagueId, fromUserId);
    let toRosterResult = await findTeamByLeagueIdAndUserIdServiceRole(leagueId, toUserId);
    if (fromRosterResult.error || !fromRosterResult.data) {
      return failure(fromRosterResult.error || "Failed to load proposer roster");
    }
    if (toRosterResult.error || !toRosterResult.data) {
      return failure(toRosterResult.error || "Failed to load recipient roster");
    }

    const norm = (id: string | null) => (id != null ? String(id) : "");
    const fromRosterRow = fromRosterResult.data.find(
      (r) => r.player_id != null && norm(r.player_id) === norm(fromPlayerId)
    );
    let toRosterRow = toRosterResult.data.find(
      (r) => r.player_id != null && norm(r.player_id) === norm(toPlayerId)
    );

    // If recipient has no roster row for to_player_id, they may have it only in roster_snapshots
    // (e.g. "their roster" when proposing came from getEnrichedRosterForWeek = roster_snapshots).
    // Insert the missing roster row so the swap can proceed (sync fix).
    if (!toRosterRow) {
      const toSnapshotsCheck = await findRosterSnapshotsByTeamServiceRole(leagueId, toUserId);
      const hasInSnapshot =
        toSnapshotsCheck.data?.some(
          (s) => s.player_id != null && norm(s.player_id) === norm(toPlayerId)
        ) ?? false;
      if (hasInSnapshot) {
        const insertResult = await insertRosterRowServiceRole({
          leagueId,
          userId: toUserId,
          playerId: toPlayerId,
          slotRole: "Bench",
          slotNumber: null,
        });
        if (insertResult.error || !insertResult.data) {
          return failure(insertResult.error || "Failed to sync recipient roster row");
        }
        toRosterRow = insertResult.data;
      } else {
        return failure("Recipient's roster does not contain the offered player");
      }
    }

    if (!fromRosterRow) {
      return failure("Proposer's roster does not contain the offered player");
    }

    const updateFrom = await updateRosterPlayerIdServiceRole(fromRosterRow.id, toPlayerId);
    const updateTo = await updateRosterPlayerIdServiceRole(toRosterRow.id, fromPlayerId);
    if (updateFrom.error || updateTo.error) {
      return failure(updateFrom.error || updateTo.error || "Failed to swap roster");
    }

    // 2) Swap roster_snapshots for all weeks >= effective_week where both snapshots exist (service role)
    const fromSnapshotsResult = await findRosterSnapshotsByTeamServiceRole(leagueId, fromUserId);
    const toSnapshotsResult = await findRosterSnapshotsByTeamServiceRole(leagueId, toUserId);
    if (fromSnapshotsResult.error || !fromSnapshotsResult.data) {
      return failure(fromSnapshotsResult.error || "Failed to load proposer snapshots");
    }
    if (toSnapshotsResult.error || !toSnapshotsResult.data) {
      return failure(toSnapshotsResult.error || "Failed to load recipient snapshots");
    }

    const fromRelevant = fromSnapshotsResult.data.filter(
      (s) => s.player_id != null && norm(s.player_id) === norm(fromPlayerId) && s.week_number >= effectiveWeek
    );
    const toRelevant = toSnapshotsResult.data.filter(
      (s) => s.player_id != null && norm(s.player_id) === norm(toPlayerId) && s.week_number >= effectiveWeek
    );
    const weeksToSwap = new Set(
      fromRelevant.map((s) => s.week_number).filter((w) => toRelevant.some((t) => t.week_number === w))
    );

    for (const weekNumber of weeksToSwap) {
      const fromSnapshot = fromRelevant.find((s) => s.week_number === weekNumber)!;
      const toSnapshot = toRelevant.find((s) => s.week_number === weekNumber)!;

      const delFrom = await deleteRosterSnapshotOneServiceRole(
        leagueId,
        fromUserId,
        weekNumber,
        fromPlayerId
      );
      const delTo = await deleteRosterSnapshotOneServiceRole(
        leagueId,
        toUserId,
        weekNumber,
        toPlayerId
      );
      if (delFrom.error || delTo.error) {
        return failure(delFrom.error || delTo.error || "Failed to delete snapshot");
      }

      const insertResult = await upsertRosterSnapshotsServiceRole([
        {
          league_id: leagueId,
          user_id: fromUserId,
          week_number: weekNumber,
          player_id: toPlayerId,
          slot_role: fromSnapshot.slot_role ?? "Bench",
          slot_number: fromSnapshot.slot_number,
        },
        {
          league_id: leagueId,
          user_id: toUserId,
          week_number: weekNumber,
          player_id: fromPlayerId,
          slot_role: toSnapshot.slot_role ?? "Bench",
          slot_number: toSnapshot.slot_number,
        },
      ]);
      if (insertResult.error) {
        return failure(insertResult.error || "Failed to insert swapped snapshots");
      }
    }

    // 3) Mark trade accepted
    const updated: Trade = {
      ...trade,
      status: "accepted",
      completed_at: new Date().toISOString(),
    };
    return update(updated);
  }
}

