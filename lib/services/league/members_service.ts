import { Result, success, failure } from "@/lib/types";
import { MemberRow } from "@/lib/types/members_types";
import { League, LeagueMember, LeagueMemberInsert, LeagueSettings } from "@/lib/types";
import { findAll, findByUserId, findByUserIdIncludingDeleted, findById, create, countMembers, updateStatusToDeleted, updateMemberToJoined } from "@/lib/database/queries/leagues_members_queries";

export class MembersService {
  static async getLeagueMember(leagueId: string, userId: string) : Promise<Result<LeagueMember>> {
    const result = await findByUserId(userId, leagueId);

    if (result.error || !result.data) {
      return failure(result.error || "League member not found");
    }

    return success(result.data);
  }

  static async getLeagueMemberById(memberId: string) : Promise<Result<LeagueMember>> {
    const result = await findById(memberId);

    if (result.error || !result.data) {
      return failure(result.error || "League member not found");
    }

    return success(result.data);
  }

  static async getAllLeagueMembers(leagueId: string) : Promise<Result<LeagueMember[]>> {
    const result = await findAll(leagueId);

    if (result.error || !result.data) {
      return failure(result.error || "Failed to get all league members");
    }

    return success(result.data);
  }

  /**
   * Gets the count of members in a league.
   * More efficient than getAllLeagueMembers when you only need the count.
   */
  static async getLeagueMemberCount(leagueId: string): Promise<Result<number>> {
    const result = await countMembers(leagueId);
    
    if (result.error) {
      return failure(result.error);
    }
    
    return success(result.data ?? 0);
  }
  
  static async getMembersTable(leagueId: string, league: League, allMembers: LeagueMember[]) : Promise<Result<MemberRow[]>> {
    const settings = league.settings as LeagueSettings | null;
    const numberOfTeams = settings?.numberOfTeams;
    if (!numberOfTeams || numberOfTeams === 0) {
      return failure("No Number of Teams Found");
    }
    
    // Use manager_name from the database (denormalized column, no N+1 query needed)
    // Note: manager_name is populated by database triggers when member is created/updated
    const membersTable: MemberRow[] = allMembers.map((member, index) => {
      // Access manager_name from the member object (added by migration)
      // Type assertion needed until TypeScript types are regenerated
      const managerName = (member as any).manager_name || "Unknown User";
      
      return {
        league_number: index + 1, // Use array index for display purposes only
        abbreviation: member.abbreviation || "TBD",
        team_icon: member.team_icon || "",
        team_name: member.team_name || `${managerName}'s Team`,
        manager_name: managerName,
        status: member.status || "",
        user_id: member.user_id, // Keep user_id for sorting
        role: member.role ?? undefined, // Include role for UI checks
        draft_pick_order: member.draft_pick_order ?? undefined, // Include draft pick order for sorting
      };
    });

    return success(membersTable);
  }


  static async createMember(member: LeagueMemberInsert): Promise<Result<LeagueMember>> {
    // First, check if user was previously a member (including deleted)
    const existingMember = await findByUserIdIncludingDeleted(member.user_id, member.league_id);
    
    // If a deleted member exists, try to update them instead of inserting
    if (existingMember.data) {
      const updateResult = await updateMemberToJoined(
        member.user_id,
        member.league_id,
        {
          role: member.role,
          abbreviation: member.abbreviation,
          team_name: member.team_name,
        }
      );
      
      // If update succeeded, return the updated member
      if (updateResult.data) {
        return success(updateResult.data);
      }
      
      // If update failed (e.g., member was hard-deleted or RLS blocked it), fall through to create new member
      // This handles edge cases gracefully
    }
    
    // Create a new member (either no existing member, or update failed)
    const newMember : LeagueMemberInsert = {
      league_id: member.league_id,
      user_id: member.user_id,
      role: member.role,
      abbreviation: member.abbreviation,
      team_name: member.team_name,
      status: member.status,
    }
    
    const result = await create(newMember);
    if (result.error || !result.data) {
      return failure(result.error || "Failed to create member");
    }
    return success(result.data);
  }

  static async deleteMemberFromLeague(userId: string, leagueId: string) : Promise<Result<void>> {
    const result = await updateStatusToDeleted(userId, leagueId);
    if (result.error) {
      return failure(result.error);
    }
    return success(undefined);
  }
}
