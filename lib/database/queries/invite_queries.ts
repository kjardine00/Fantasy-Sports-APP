import { TABLES } from "@/lib/database/tables";
import { Invite, InviteInsert } from "@/lib/types";
import { Result, success, failure } from "@/lib/types";
import { deleteRows, findRow, findRows, insertRow, updateRows } from "@/lib/local-db/query";
import { newId } from "@/lib/local-db/ids";

export async function findById(inviteId: string): Promise<Result<Invite>> {
  const data = findRow<Invite>(TABLES.INVITES, (row) => row.id === inviteId);
  if (!data) return failure("Invite not found");
  return success(data);
}

export async function findByLeagueId(leagueId: string): Promise<Result<Invite[]>> {
  return success(findRows<Invite>(TABLES.INVITES, (row) => row.league_id === leagueId));
}

export async function findByToken(token: string): Promise<Result<Invite>> {
  const data = findRow<Invite>(TABLES.INVITES, (row) => row.token === token);
  if (!data) return failure("Invite not found");
  return success(data);
}

export async function findGenericByLeagueId(leagueId: string): Promise<Result<Invite>> {
  const data = findRow<Invite>(
    TABLES.INVITES,
    (row) =>
      row.league_id === leagueId &&
      row.invite_type === "general" &&
      row.status === "pending"
  );
  if (!data) return failure("Invite not found");
  return success(data);
}

export async function create(invite: InviteInsert): Promise<Result<Invite>> {
  const data = insertRow<Invite>(TABLES.INVITES, {
    ...(invite as Invite),
    token: invite.token ?? newId(),
    current_uses: invite.current_uses ?? 0,
    status: invite.status ?? "pending",
  });
  return success(data);
}

export async function update(invite: Invite): Promise<Result<Invite>> {
  const [data] = updateRows<Invite>(TABLES.INVITES, (row) => row.id === invite.id, invite);
  if (!data) return failure("Invite not found");
  return success(data);
}

export async function deactivateByLeagueId(leagueId: string): Promise<Result<Invite>> {
  const [data] = updateRows<Invite>(
    TABLES.INVITES,
    (row) =>
      row.league_id === leagueId &&
      row.invite_type === "general" &&
      row.status === "pending",
    { status: "expired" }
  );
  if (!data) return failure("No generic invite found to deactivate");
  return success(data);
}

export async function deleteById(inviteId: string): Promise<Result<boolean>> {
  deleteRows<Invite>(TABLES.INVITES, (row) => row.id === inviteId);
  return success(true);
}
