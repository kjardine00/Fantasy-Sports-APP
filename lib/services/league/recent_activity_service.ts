import { Result, success, failure } from "@/lib/types";
import { RecentActivityType, RecentActivityItem } from "@/lib/types/recent_activity_types";
import { LeagueService } from "./leagues_service";
import { MembersService } from "./members_service";
import { findByLeagueId } from "@/lib/database/queries/draft_queries";
import { findByLeagueId as findTradesByLeagueId } from "@/lib/database/queries/trades_queries";
import { findByIds as findPlayersByIds } from "@/lib/database/queries/players_queries";
import { findByLeagueId as findMatchupsByLeagueId } from "@/lib/database/queries/matchups_queries";

/**
 * Fetches all activity data for a league and returns items sorted by date (newest first).
 * Extend this service to add more activity sources (drafts, trades, etc.).
 */
export async function getRecentActivityForLeague(
  leagueId: string
): Promise<Result<RecentActivityItem[]>> {
  const items: RecentActivityItem[] = [];

  const leagueResult = await LeagueService.getLeague(leagueId);
  if (leagueResult.error) {
    return failure(leagueResult.error);
  }

  const league = leagueResult.data!;

  if (league.created_at) {
    const leagueName = league.name ?? "League";
    items.push({
      type: RecentActivityType.LeagueCreated,
      details: `|${leagueName}| was created`,
      date: league.created_at,
    });
  }

  const membersResult = await MembersService.getAllLeagueMembers(leagueId);
  if (!membersResult.error && membersResult.data) {
    for (const member of membersResult.data) {
      if (member.created_at) {
        const name = member.manager_name ?? "Someone";
        items.push({
          type: RecentActivityType.MemberJoined,
          details: `|${name}| joined the league`,
          date: member.created_at,
        });
      }
    }
  }

  const draftResult = await findByLeagueId(leagueId);
  if (!draftResult.error && draftResult.data) {
    const draft = draftResult.data;
    if (draft.scheduled_start && draft.created_at) {
      items.push({
        type: RecentActivityType.DraftScheduled,
        details: "The draft has been scheduled for ",
        date: draft.created_at!,
        scheduled_start_iso: draft.scheduled_start ?? undefined,
      });
    }
    if (draft.ended_at) {
      items.push({
        type: RecentActivityType.DraftCompleted,
        details: "The draft has been completed.",
        date: draft.ended_at,
      });
    }
  }

  const tradesResult = await findTradesByLeagueId(leagueId);
  if (!tradesResult.error && tradesResult.data) {
    const completedTrades = tradesResult.data.filter(
      (t) => t.completed_at && t.status === "accepted"
    );
    if (completedTrades.length > 0) {
      const memberByUserId = new Map<string, { team_name: string; manager_name: string }>();
      if (membersResult.data) {
        membersResult.data.forEach((m) =>
          memberByUserId.set(m.user_id, {
            team_name: m.team_name ?? "Unknown Team",
            manager_name: m.manager_name ?? "Someone",
          })
        );
      }
      const playerIds = [...new Set(completedTrades.flatMap((t) => [t.from_player_id, t.to_player_id]))];
      const playersResult = await findPlayersByIds(playerIds);
      const playerNameById = new Map<string, string>();
      if (!playersResult.error && playersResult.data) {
        playersResult.data.forEach((p) => playerNameById.set(p.id, p.name ?? "Unknown Player"));
      }
      for (const trade of completedTrades) {
        const fromMember = memberByUserId.get(trade.from_user_id);
        const toMember = memberByUserId.get(trade.to_user_id);
        const fromPlayerName = playerNameById.get(trade.from_player_id) ?? "Unknown Player";
        const toPlayerName = playerNameById.get(trade.to_player_id) ?? "Unknown Player";
        const fromTeam = fromMember?.team_name ?? "Unknown Team";
        const fromUser = fromMember?.manager_name ?? "Someone";
        const toTeam = toMember?.team_name ?? "Unknown Team";
        items.push({
          type: RecentActivityType.TradeCompleted,
          details: `|${fromUser}|'s |${fromTeam}| traded |${fromPlayerName}| to |${toTeam}| for |${toPlayerName}|.`,
          date: trade.completed_at!,
        });
      }
    }
  }

  const matchupsResult = await findMatchupsByLeagueId(leagueId);
  if (!matchupsResult.error && matchupsResult.data && membersResult.data) {
    const matchupsWithWinner = matchupsResult.data.filter((m) => m.winner_id != null);
    const memberByUserId = new Map(
      membersResult.data.map((m) => [
        m.user_id,
        { team_name: m.team_name ?? "Unknown Team", manager_name: m.manager_name ?? "Someone" },
      ])
    );
    const weekNumbers = [...new Set(matchupsWithWinner.map((m) => m.week_number))];
    for (const weekNumber of weekNumbers) {
      const weekMatchups = matchupsWithWinner.filter((m) => m.week_number === weekNumber);
      let highestScore = -1;
      let highestUserId: string | null = null;
      let latestUpdatedAt: string | null = null;
      for (const m of weekMatchups) {
        const u1Score = m.user1_score ?? -1;
        const u2Score = m.user2_score ?? -1;
        if (u1Score > highestScore) {
          highestScore = u1Score;
          highestUserId = m.user1_id;
        }
        if (u2Score > highestScore) {
          highestScore = u2Score;
          highestUserId = m.user2_id;
        }
        const updated = m.updated_at ?? null;
        if (updated && (!latestUpdatedAt || updated > latestUpdatedAt)) {
          latestUpdatedAt = updated;
        }
      }
      if (highestUserId != null && latestUpdatedAt) {
        const userName = memberByUserId.get(highestUserId)?.manager_name ?? "Someone";
        items.push({
          type: RecentActivityType.WeekCompletion,
          details: `Week ${weekNumber} completed, |${userName}| had the highest score at ${highestScore}`,
          date: latestUpdatedAt,
        });
      }
    }
  }

  const sorted = [...items].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return success(sorted);
}
