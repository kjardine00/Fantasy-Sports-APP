import {TABLES} from "@/lib/database/tables";
import { League, LeagueInsert, LeagueSettings } from "@/lib/types";
import { LeagueUpdate } from "@/lib/database/type-aliases";
import { Result, success, failure } from "@/lib/types";
import { createClient } from "@/lib/database/server";

// ============== FIND ==============
/**
 * Finds a league by its ID.
 * @param leagueId - The ID of the league to find.
 */
export async function findById(leagueId:string) : Promise<Result<League>> {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from(TABLES.LEAGUES)
        .select("*")
        .eq("id", leagueId)
        .single();
        
    if (error) {
        return failure(error.message);
    }
    return success(data);
}

/**
 * Finds a league by its short code.
 * @param shortCode - The short code of the league to find.
 */
export async function findByShortCode(shortCode: string) : Promise<Result<League>> {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from(TABLES.LEAGUES)
        .select("*")
        .eq("short_code", shortCode)
        .single();

        if (error) {
            console.error("findByShortCode error:", error);
            console.error("shortCode:", shortCode);
            return failure(error.message);
        }
        if (!data) {
            return failure("League not found");
        }
    return success(data);
}

/**
 * Finds ALL leagues by a user's ID.
 * @param userId - The ID of the user to find leagues for.
 */
export async function findAllByUserId(userId: string) : Promise<Result<League[]>> {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from(TABLES.LEAGUES_MEMBERS)
        .select("leagues (*)")
        .eq("user_id", userId);
        
    if (error) {
        return failure(error.message);
    }
    // Ensure data is always an array, even if Supabase returns null
    // Without the parentheses, the .map() would only apply to the empty array!
    return success((data ?? []).map((item: any) => item.leagues));
}

/**
 * Finds all league memberships by a user's ID, including the league data.
 * Returns an array of objects with league_id and leagues properties.
 * @param userId - The ID of the user to find leagues for.
 */
export async function findByUserId(userId: string): Promise<Result<Array<{ league_id: string; leagues: League[] }>>> {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from(TABLES.LEAGUES_MEMBERS)
        .select("league_id, leagues (*)")
        .eq("user_id", userId);
        
    if (error) {
        return failure(error.message);
    }
    // Ensure data is always an array, even if Supabase returns null
    return success((data ?? []).map((item: any) => ({
        league_id: item.league_id,
        leagues: Array.isArray(item.leagues) ? item.leagues : [item.leagues].filter(Boolean)
    })));
}

// ============== CREATE ==============
/**
 * Creates a new league in the database.
 * @param league - The league to create.
 */
export async function create(league: LeagueInsert): Promise<Result<League>> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from(TABLES.LEAGUES)
    .insert(league)
    .select()
    .single();
    
    if (error) {
      return failure(error.message);
    }
    return success(data);
}

// ============== UPDATE ==============
/**
 * Updates a league in the database.
 * @param league - The league fields to update (must include id).
 */
export async function update(league: LeagueUpdate & { id: string }) : Promise<Result<League>> {
    const supabase = await createClient();
    const { id, ...updateData } = league;
    const { data, error } = await supabase
        .from(TABLES.LEAGUES)
        .update(updateData)
        .eq("id", id)
        .select()
        .single();
        
    if (error) {
        return failure(error.message);
    }
    return success(data);
}

export async function updateSettings(leagueId: string, settings: Partial<LeagueSettings>) : Promise<Result<League>> {
    const supabase = await createClient();

    // Fetch current settings to merge with incoming partial
    const { data: current, error: fetchError } = await supabase
        .from(TABLES.LEAGUES)
        .select("settings")
        .eq("id", leagueId)
        .single();

    if (fetchError) {
        return failure(fetchError.message);
    }

    const mergedSettings = { ...(current?.settings ?? {}), ...settings } as LeagueSettings;

    const { data, error } = await supabase
        .from(TABLES.LEAGUES)
        .update({ settings: mergedSettings })
        .eq("id", leagueId)
        .select()
        .single();

    if (error) {
        return failure(error.message);
    }
    return success(data);
}

// ============== DELETE ==============
/**
 * Deletes a league from the database by its ID.
 * @param leagueId - The ID of the league to delete.
 */
export async function deleteById(leagueId: string) {
    const supabase = await createClient();
    const { error } = await supabase
        .from(TABLES.LEAGUES)
        .delete()
        .eq("id", leagueId);
        
    if (error) {
        return failure(error.message);
    }
    return success(true);
}

// ============== EXISTS ==============
/**
 * Checks if a league exists in the database by its ID.
 * @param leagueId - The ID of the league to check.
 */
export async function existsById(leagueId: string) : Promise<Result<boolean>> {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from(TABLES.LEAGUES)
        .select("id")
        .eq("id", leagueId)
        .maybeSingle();
        
    if (error) {
        return failure(error.message);
    }
    return success(!!data);
}

export async function existsByShortCode(shortCode: string) : Promise<Result<boolean>> {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from(TABLES.LEAGUES)
        .select("id")
        .eq("short_code", shortCode)
        .maybeSingle();
    if (error) {
        return failure(error.message);
    }
    return success(!!data);
}

/**
 * Finds all public leagues with member_count and invite_token.
 * @returns Array of public leagues with member_count and invite_token properties
 */
export async function findPublicLeagues(): Promise<Result<(League & { member_count: number; invite_token?: string })[]>> {
    const supabase = await createClient();
    
    // First, fetch all public leagues
    const { data: leagues, error: leaguesError } = await supabase
        .from(TABLES.LEAGUES)
        .select("*")
        .eq("is_public", true)
        .order("created_at", { ascending: false });
        
    if (leaguesError) {
        return failure(leaguesError.message);
    }
    
    if (!leagues || leagues.length === 0) {
        return success([]);
    }
    
    // Get member counts for all leagues in a single query
    const leagueIds = leagues.map(league => league.id);
    const { data: memberCounts, error: countError } = await supabase
        .from(TABLES.LEAGUES_MEMBERS)
        .select("league_id")
        .in("league_id", leagueIds)
        .neq("status", "Deleted");
    
    if (countError) {
        return failure(countError.message);
    }
    
    // Get generic invite tokens for all leagues
    const { data: invites, error: invitesError } = await supabase
        .from(TABLES.INVITES)
        .select("league_id, token")
        .in("league_id", leagueIds)
        .eq("invite_type", "general")
        .eq("status", "pending");
    
    if (invitesError) {
        // Don't fail if invites can't be fetched, just log it
        console.warn("Error fetching invite tokens:", invitesError.message);
    }
    
    // Count members per league
    const countMap = new Map<string, number>();
    (memberCounts || []).forEach((member: { league_id: string }) => {
        countMap.set(member.league_id, (countMap.get(member.league_id) || 0) + 1);
    });
    
    // Map invite tokens per league
    const inviteTokenMap = new Map<string, string>();
    (invites || []).forEach((invite: { league_id: string; token: string }) => {
        inviteTokenMap.set(invite.league_id, invite.token);
    });
    
    // Merge counts and invite tokens with leagues
    const leaguesWithCounts = leagues.map(league => ({
        ...league,
        member_count: countMap.get(league.id) || 0,
        invite_token: inviteTokenMap.get(league.id)
    }));
    
    return success(leaguesWithCounts);
}