export enum RecentActivityType {
  LeagueCreated = "league_created",
  MemberJoined = "member_joined",
  MemberRemoved = "member_removed",
  DraftScheduled = "draft_scheduled",
  DraftCompleted = "draft_completed",
  TradeCompleted = "trade_completed",
  WeekCompletion = "week_completion",
}

export type RecentActivityItem = {
  type: RecentActivityType;
  details: string;
  /** ISO date string from DB */
  date: string;
  /** Optional ISO date for types that show a formatted date in details (e.g. DraftScheduled) */
  scheduled_start_iso?: string;
};
