import { TABLES } from "@/lib/database/tables";
import { RosterSnapshot, Player, RealTeam } from "@/lib/types";
import { Result, failure, success } from "@/lib/types";
import { deleteRows, findRow, findRows, upsertRow } from "@/lib/local-db/query";

export async function findByTeam(
  leagueId: string,
  userId: string
): Promise<Result<RosterSnapshot[]>> {
  const data = findRows<RosterSnapshot>(
    TABLES.ROSTER_SNAPSHOTS,
    (row) => row.league_id === leagueId && row.user_id === userId
  ).sort((a, b) => a.week_number - b.week_number);
  return success(data);
}

export async function findByTeamServiceRole(
  leagueId: string,
  userId: string
): Promise<Result<RosterSnapshot[]>> {
  return findByTeam(leagueId, userId);
}

export async function findByTeamAndWeek(
  leagueId: string,
  userId: string,
  weekNumber: number
): Promise<Result<RosterSnapshot[]>> {
  const data = findRows<RosterSnapshot>(
    TABLES.ROSTER_SNAPSHOTS,
    (row) =>
      row.league_id === leagueId &&
      row.user_id === userId &&
      row.week_number === weekNumber
  ).sort((a, b) => (a.slot_number ?? 999) - (b.slot_number ?? 999));
  return success(data);
}

export async function findByTeamAndWeekServiceRole(
  leagueId: string,
  userId: string,
  weekNumber: number
): Promise<Result<RosterSnapshot[]>> {
  return findByTeamAndWeek(leagueId, userId, weekNumber);
}

export async function findByTeamAndWeekWithPlayers(
  leagueId: string,
  userId: string,
  weekNumber: number
): Promise<
  Result<
    Array<{
      player_id: string | null;
      slot_role: string | null;
      slot_number: number | null;
      player_points: number | null;
      player_name: string | null;
      player_nickname: string | null;
      player_team: string | null;
      player_team_id: string | null;
    }>
  >
> {
  const snapshots = (await findByTeamAndWeek(leagueId, userId, weekNumber)).data ?? [];
  return success(
    snapshots.map((item) => {
      const player = item.player_id
        ? findRow<Player>(TABLES.PLAYERS, (row) => row.id === item.player_id)
        : null;
      return {
        player_id: item.player_id,
        slot_role: item.slot_role,
        slot_number: item.slot_number,
        player_points: item.player_points,
        player_name: player?.name || null,
        player_nickname: player?.nickname ?? null,
        player_team: player?.team || null,
        player_team_id: player?.team_id || null,
      };
    })
  );
}

export async function findByTeamAndWeekWithPlayersAndTeams(
  leagueId: string,
  userId: string,
  weekNumber: number
): Promise<
  Result<
    Array<
      RosterSnapshot & {
        players:
          | (Player & {
              real_teams: RealTeam | null;
            })
          | null;
      }
    >
  >
> {
  const snapshots = (await findByTeamAndWeek(leagueId, userId, weekNumber)).data ?? [];
  return success(
    snapshots.map((item) => {
      const player = item.player_id
        ? findRow<Player>(TABLES.PLAYERS, (row) => row.id === item.player_id)
        : null;
      const team =
        player?.team_id
          ? findRow<RealTeam>(TABLES.REAL_TEAMS, (row) => row.id === player.team_id)
          : null;
      return {
        ...item,
        players: player
          ? {
              ...player,
              real_teams: team
                ? ({ id: team.id, name: team.name, manager: team.manager } as RealTeam)
                : null,
            }
          : null,
      };
    })
  );
}

export async function upsertRosterSnapshot(snapshot: {
  league_id: string;
  user_id: string;
  week_number: number;
  player_id: string;
  slot_role: string;
  slot_number: number | null;
}): Promise<Result<RosterSnapshot>> {
  const data = upsertRow<RosterSnapshot>(
    TABLES.ROSTER_SNAPSHOTS,
    snapshot as RosterSnapshot,
    (row) =>
      row.league_id === snapshot.league_id &&
      row.user_id === snapshot.user_id &&
      row.week_number === snapshot.week_number &&
      row.player_id === snapshot.player_id
  );
  return success(data);
}

export async function upsertRosterSnapshots(
  snapshots: Array<{
    league_id: string;
    user_id: string;
    week_number: number;
    player_id: string;
    slot_role: string;
    slot_number: number | null;
  }>
): Promise<Result<RosterSnapshot[]>> {
  const results: RosterSnapshot[] = [];
  for (const snapshot of snapshots) {
    const result = await upsertRosterSnapshot(snapshot);
    if (result.data) results.push(result.data);
  }
  return success(results);
}

export async function isWeekLocked(
  leagueId: string,
  weekNumber: number
): Promise<Result<boolean>> {
  const locked = findRows<RosterSnapshot>(
    TABLES.ROSTER_SNAPSHOTS,
    (row) => row.league_id === leagueId && row.week_number === weekNumber && row.locked === true
  );
  return success(locked.length > 0);
}

export async function deleteOne(
  leagueId: string,
  userId: string,
  weekNumber: number,
  playerId: string
): Promise<Result<void>> {
  deleteRows<RosterSnapshot>(
    TABLES.ROSTER_SNAPSHOTS,
    (row) =>
      row.league_id === leagueId &&
      row.user_id === userId &&
      row.week_number === weekNumber &&
      row.player_id === playerId
  );
  return success(undefined);
}

export async function deleteOneServiceRole(
  leagueId: string,
  userId: string,
  weekNumber: number,
  playerId: string
): Promise<Result<void>> {
  return deleteOne(leagueId, userId, weekNumber, playerId);
}

export async function upsertRosterSnapshotsServiceRole(
  snapshots: Array<{
    league_id: string;
    user_id: string;
    week_number: number;
    player_id: string;
    slot_role: string;
    slot_number: number | null;
  }>
): Promise<Result<RosterSnapshot[]>> {
  return upsertRosterSnapshots(snapshots);
}

export async function deleteByTeamAndWeek(
  leagueId: string,
  userId: string,
  weekNumber: number
): Promise<Result<void>> {
  deleteRows<RosterSnapshot>(
    TABLES.ROSTER_SNAPSHOTS,
    (row) =>
      row.league_id === leagueId &&
      row.user_id === userId &&
      row.week_number === weekNumber
  );
  return success(undefined);
}
