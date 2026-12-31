import { TABLES } from "@/lib/database/tables";
import { LeagueMember, LeagueMemberInsert } from "@/lib/types";
import { Result, success, failure } from "@/lib/types";
import { findRow, findRows, insertRow, tableRows, updateRows } from "@/lib/local-db/query";
import { refreshLeagueMemberCounts } from "@/lib/local-db/triggers";
import { findRow as findProfile } from "@/lib/local-db/query";
import type { Profile } from "@/lib/types";

function notDeleted(member: LeagueMember): boolean {
  return member.status !== "Deleted";
}

export async function findByUserId(
  userId: string,
  leagueId: string
): Promise<Result<LeagueMember | null>> {
  const data = findRow<LeagueMember>(
    TABLES.LEAGUES_MEMBERS,
    (row) => row.user_id === userId && row.league_id === leagueId && notDeleted(row)
  );
  return success(data);
}

export async function findByUserIdIncludingDeleted(
  userId: string,
  leagueId: string
): Promise<Result<LeagueMember | null>> {
  const data = findRow<LeagueMember>(
    TABLES.LEAGUES_MEMBERS,
    (row) => row.user_id === userId && row.league_id === leagueId
  );
  return success(data);
}

export async function findById(id: string): Promise<Result<LeagueMember | null>> {
  const data = findRow<LeagueMember>(
    TABLES.LEAGUES_MEMBERS,
    (row) => row.id === id && notDeleted(row)
  );
  if (!data) return failure("League member not found");
  return success(data);
}

export async function findByTeamId(
  leagueId: string,
  teamId: string
): Promise<Result<LeagueMember>> {
  const data = findRow<LeagueMember>(
    TABLES.LEAGUES_MEMBERS,
    (row) =>
      row.league_id === leagueId &&
      String(row.league_number) === String(teamId) &&
      notDeleted(row)
  );
  if (!data) return failure("League member not found");
  return success(data);
}

export async function findAll(leagueId: string) {
  const data = findRows<LeagueMember>(
    TABLES.LEAGUES_MEMBERS,
    (row) => row.league_id === leagueId && notDeleted(row)
  );
  return success(data);
}

export async function create(member: LeagueMemberInsert): Promise<Result<LeagueMember>> {
  const profile = findProfile<Profile>(TABLES.PROFILES, (row) => row.auth_id === member.user_id);
  const data = insertRow<LeagueMember>(TABLES.LEAGUES_MEMBERS, {
    ...(member as LeagueMember),
    manager_name: member.manager_name ?? profile?.name ?? null,
    status: member.status ?? "Joined",
  });
  refreshLeagueMemberCounts(member.league_id);
  return success(data);
}

export async function updateStatusToDeleted(
  userId: string,
  leagueId: string
): Promise<Result<void>> {
  updateRows<LeagueMember>(
    TABLES.LEAGUES_MEMBERS,
    (row) => row.user_id === userId && row.league_id === leagueId,
    { status: "Deleted" }
  );
  refreshLeagueMemberCounts(leagueId);
  return success(undefined);
}

export async function updateMemberToJoined(
  userId: string,
  leagueId: string,
  updates: Partial<LeagueMember>
): Promise<Result<LeagueMember>> {
  const [data] = updateRows<LeagueMember>(
    TABLES.LEAGUES_MEMBERS,
    (row) => row.user_id === userId && row.league_id === leagueId,
    { status: "Joined", ...updates }
  );
  if (!data) return failure("Member not found or could not be updated");
  refreshLeagueMemberCounts(leagueId);
  return success(data);
}

export async function updateMember(
  userId: string,
  leagueId: string,
  updates: Partial<LeagueMember>
): Promise<Result<LeagueMember>> {
  const [data] = updateRows<LeagueMember>(
    TABLES.LEAGUES_MEMBERS,
    (row) => row.user_id === userId && row.league_id === leagueId,
    updates
  );
  if (!data) return failure("Member not found");
  return success(data);
}

export async function countMembers(leagueId: string): Promise<Result<number>> {
  const count = tableRows<LeagueMember>(TABLES.LEAGUES_MEMBERS).filter(
    (row) => row.league_id === leagueId && notDeleted(row)
  ).length;
  return success(count);
}

export async function countTeams(leagueId: string) {
  const result = await countMembers(leagueId);
  return { data: result.data, error: result.error };
}

export async function findPickOrderByUser(leagueId: string) {
  const members = tableRows<LeagueMember>(TABLES.LEAGUES_MEMBERS)
    .filter((row) => row.league_id === leagueId && notDeleted(row))
    .sort((a, b) => (a.draft_pick_order ?? 999) - (b.draft_pick_order ?? 999))
    .map((row) => ({ user_id: row.user_id, draft_pick_order: row.draft_pick_order }));
  return { data: members, error: members.length ? null : "No members found in league" };
}
