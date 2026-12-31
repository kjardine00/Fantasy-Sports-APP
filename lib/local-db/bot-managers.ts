import type { LeagueMember, Profile } from "@/lib/types";
import { newId, nowIso } from "./ids";
import { getDemoSeedMeta } from "./seed";
import { getDatabase, persistDatabase } from "./store";
import { refreshLeagueMemberCounts } from "./triggers";

export function isBotUserId(userId: string | null | undefined): boolean {
  if (!userId) return false;
  if (getDemoSeedMeta().botAuthUserIds.includes(userId)) return true;
  return getDatabase().profiles.some(
    (profile) => profile.auth_id === userId && profile.role === "bot"
  );
}

export function seedOtherManagersForLeague(
  leagueId: string,
  numberOfTeams: number
): void {
  const db = getDatabase();
  const existing = db.leagues_members.filter(
    (member) => member.league_id === leagueId && member.status !== "Deleted"
  );
  const needed = Math.max(0, numberOfTeams - existing.length);
  if (needed === 0) {
    refreshLeagueMemberCounts(leagueId);
    persistDatabase();
    return;
  }

  const usedUserIds = new Set(existing.map((member) => member.user_id));
  const botIds = getDemoSeedMeta().botAuthUserIds.filter((id) => !usedUserIds.has(id));
  const botProfiles = botIds
    .map((authId) => db.profiles.find((profile) => profile.auth_id === authId))
    .filter((profile): profile is Profile => !!profile);

  for (let i = 0; i < needed; i++) {
    const seeded = botProfiles[i];
    let authId: string;
    let managerName: string;

    if (seeded) {
      authId = seeded.auth_id;
      managerName = seeded.name || `Manager ${i + 2}`;
    } else {
      authId = newId();
      managerName = `Draft Bot ${i + 1}`;
      const profile: Profile = {
        id: newId(),
        auth_id: authId,
        email: null,
        name: managerName,
        role: "bot",
        created_at: nowIso(),
        updated_at: nowIso(),
      };
      db.profiles.push(profile);
    }

    const member: LeagueMember = {
      id: newId(),
      league_id: leagueId,
      user_id: authId,
      role: "member",
      status: "Joined",
      manager_name: managerName,
      team_name: `${managerName}'s Team`,
      team_icon: null,
      league_number: existing.length + i + 1,
      draft_pick_order: null,
      created_at: nowIso(),
    };
    db.leagues_members.push(member);
  }

  refreshLeagueMemberCounts(leagueId);
  persistDatabase();
}
