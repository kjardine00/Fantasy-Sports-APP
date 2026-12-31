import { TABLES } from "@/lib/database/tables";
import { League, LeagueInsert, LeagueSettings } from "@/lib/types";
import { LeagueUpdate } from "@/lib/database/type-aliases";
import { Result, success, failure } from "@/lib/types";
import { deleteRows, findRow, findRows, insertRow, tableRows, updateRows } from "@/lib/local-db/query";
import { nowIso } from "@/lib/local-db/ids";
import { onLeagueDraftStatusCompleted } from "@/lib/local-db/triggers";

export async function findById(leagueId: string): Promise<Result<League>> {
  const data = findRow<League>(TABLES.LEAGUES, (row) => row.id === leagueId);
  if (!data) return failure("League not found");
  return success(data);
}

export async function findByShortCode(shortCode: string): Promise<Result<League>> {
  const data = findRow<League>(TABLES.LEAGUES, (row) => row.short_code === shortCode);
  if (!data) return failure("League not found");
  return success(data);
}

export async function findAllByUserId(userId: string): Promise<Result<League[]>> {
  const memberships = findRows(TABLES.LEAGUES_MEMBERS, (row: any) => row.user_id === userId && row.status !== "Deleted");
  const leagueIds = new Set(memberships.map((row: any) => row.league_id));
  return success(tableRows<League>(TABLES.LEAGUES).filter((league) => leagueIds.has(league.id)));
}

export async function findByUserId(
  userId: string
): Promise<Result<Array<{ league_id: string; leagues: League[] }>>> {
  const memberships = findRows(TABLES.LEAGUES_MEMBERS, (row: any) => row.user_id === userId);
  return success(
    memberships.map((item: any) => ({
      league_id: item.league_id,
      leagues: tableRows<League>(TABLES.LEAGUES).filter((league) => league.id === item.league_id),
    }))
  );
}

export async function create(league: LeagueInsert): Promise<Result<League>> {
  const data = insertRow<League>(TABLES.LEAGUES, {
    ...(league as League),
    draft_status: league.draft_status ?? "not_started",
    roster_size: league.roster_size ?? 10,
    starting_players: league.starting_players ?? 8,
    joined_members: league.joined_members ?? 0,
    is_full: league.is_full ?? false,
    is_public: league.is_public ?? false,
    number_of_teams: league.number_of_teams ?? 10,
    start_week: league.start_week ?? null,
    updated_at: nowIso(),
  });
  return success(data);
}

export async function update(league: LeagueUpdate & { id: string }): Promise<Result<League>> {
  const { id, ...updateData } = league;
  const previous = findRow<League>(TABLES.LEAGUES, (row) => row.id === id);
  const [data] = updateRows<League>(TABLES.LEAGUES, (row) => row.id === id, {
    ...updateData,
    updated_at: nowIso(),
  });
  if (!data) return failure("League not found");
  if (previous?.draft_status !== "completed" && data.draft_status === "completed") {
    onLeagueDraftStatusCompleted(data);
  }
  return success(data);
}

export async function updateSettings(
  leagueId: string,
  settings: Partial<LeagueSettings>
): Promise<Result<League>> {
  return update({
    id: leagueId,
    number_of_teams: settings.numberOfTeams,
    roster_size: settings.rosterSize,
    starting_players: settings.totalStartingPlayers,
  });
}

export async function deleteById(leagueId: string) {
  deleteRows<League>(TABLES.LEAGUES, (row) => row.id === leagueId);
  return success(true);
}

export async function existsById(leagueId: string): Promise<Result<boolean>> {
  return success(!!findRow<League>(TABLES.LEAGUES, (row) => row.id === leagueId));
}

export async function existsByShortCode(shortCode: string): Promise<Result<boolean>> {
  return success(!!findRow<League>(TABLES.LEAGUES, (row) => row.short_code === shortCode));
}

export async function findPublicLeagues(): Promise<Result<(League & { invite_token?: string })[]>> {
  const leagues = tableRows<League>(TABLES.LEAGUES)
    .filter((league) => league.is_public)
    .sort((a, b) => {
      const aTime = a.created_at ? new Date(a.created_at).getTime() : 0;
      const bTime = b.created_at ? new Date(b.created_at).getTime() : 0;
      return bTime - aTime;
    });

  const invites = tableRows<any>(TABLES.INVITES);
  return success(
    leagues.map((league) => {
      const invite = invites.find(
        (row) =>
          row.league_id === league.id &&
          row.invite_type === "general" &&
          row.status === "pending"
      );
      return {
        ...league,
        inviteToken: invite?.token,
      };
    })
  );
}
