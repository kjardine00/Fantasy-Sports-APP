import { TABLES } from "@/lib/database/tables";
import type { Trade, TradeInsert } from "@/lib/types";
import { Result, success, failure } from "@/lib/types";
import { findRow, findRows, insertRow, updateRows } from "@/lib/local-db/query";

export async function findById(tradeId: string): Promise<Result<Trade>> {
  const data = findRow<Trade>(TABLES.TRADES, (row) => row.id === tradeId);
  if (!data) return failure("Trade not found");
  return success(data);
}

export async function findByLeagueId(leagueId: string): Promise<Result<Trade[]>> {
  const data = findRows<Trade>(TABLES.TRADES, (row) => row.league_id === leagueId).sort(
    (a, b) => {
      const aTime = a.created_at ? new Date(a.created_at).getTime() : 0;
      const bTime = b.created_at ? new Date(b.created_at).getTime() : 0;
      return bTime - aTime;
    }
  );
  return success(data);
}

export async function findByUserId(leagueId: string, userId: string): Promise<Result<Trade[]>> {
  const data = findRows<Trade>(
    TABLES.TRADES,
    (row) =>
      row.league_id === leagueId &&
      (row.from_user_id === userId || row.to_user_id === userId)
  );
  return success(data);
}

export async function create(trade: TradeInsert): Promise<Result<Trade>> {
  return success(insertRow<Trade>(TABLES.TRADES, trade as Trade));
}

export async function update(trade: Trade): Promise<Result<Trade>> {
  const [data] = updateRows<Trade>(TABLES.TRADES, (row) => row.id === trade.id, trade);
  if (!data) return failure("Trade not found");
  return success(data);
}
