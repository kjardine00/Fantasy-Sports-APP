"use server";

import { requireAuth } from "../contexts/UserContext";
import { Result, Trade } from "@/lib/types";
import { TradeService, type PendingTradeEnriched } from "@/lib/services/trade/trade_service";

/**
 * Create a basic trade proposal record.
 * For now this stores a single player_id; future iterations can extend this
 * to represent multi-player trades via a join table.
 */
export async function createTradeProposalAction(params: {
  leagueId: string;
  toUserId: string;
  fromPlayerId: string;
  toPlayerId: string;
}): Promise<Result<Trade>> {
  const { user } = await requireAuth();

  const result = await TradeService.createTradeProposal({
    leagueId: params.leagueId,
    fromUserId: user.id,
    toUserId: params.toUserId,
    fromPlayerId: params.fromPlayerId,
    toPlayerId: params.toPlayerId,
  });

  return result;
}

/**
 * Fetch pending trades for the current user in a league (trades where user is from or to and status is pending).
 */
export async function getPendingTradesForUserAction(
  leagueId: string
): Promise<Result<Trade[]>> {
  const { user } = await requireAuth();

  const result = await TradeService.getTradesForUser({ leagueId, userId: user.id });
  if (result.error || !result.data) {
    return result;
  }

  const pending = result.data.filter((t) => t.status === "pending");
  return { ...result, data: pending };
}

/**
 * Fetch pending trades for the current user in a league, enriched with player and team display data for the modal.
 */
export async function getPendingTradesEnrichedForUserAction(
  leagueId: string
): Promise<Result<PendingTradeEnriched[]>> {
  const { user } = await requireAuth();
  return TradeService.getPendingTradesEnrichedForUser({
    leagueId,
    userId: user.id,
  });
}

/**
 * Deny a pending trade. Only the recipient can deny.
 * Updates trades.status = 'denied' and trades.completed_at = now().
 */
export async function denyTradeAction(tradeId: string): Promise<Result<Trade>> {
  const { user } = await requireAuth();
  return TradeService.denyTrade({ tradeId, userId: user.id });
}

/**
 * Retract a pending trade (cancel proposal). Only the proposer can retract.
 * Updates trades.status = 'retracted' and trades.completed_at = now().
 */
export async function retractTradeAction(tradeId: string): Promise<Result<Trade>> {
  const { user } = await requireAuth();
  return TradeService.retractTrade({ tradeId, userId: user.id });
}

/**
 * Accept a pending trade. Only the recipient can accept.
 * Swaps players in rosters and roster_snapshots (for weeks >= effective_week), then marks trade accepted.
 */
export async function acceptTradeAction(tradeId: string): Promise<Result<Trade>> {
  const { user } = await requireAuth();
  return TradeService.acceptTrade({ tradeId, userId: user.id });
}

