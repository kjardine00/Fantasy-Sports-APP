import { createClient } from '@/lib/database/server'
import { TABLES } from '@/lib/database/tables'
import { Profile, ProfileInsert } from '@/lib/types'
import { Result, failure, success } from '@/lib/types'

export async function create(profile: ProfileInsert): Promise<Result<Profile>> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from(TABLES.PROFILES)
    .insert({
      ...profile,
      created_at: new Date().toISOString(),
    })
    .select()
    .single()

  if (error) {
    return failure(error.message);
  }
  return success(data);
}

export async function findByAuthId(authId: string): Promise<Result<Profile>> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from(TABLES.PROFILES)
    .select('*')
    .eq('auth_id', authId)
    .single()

  if (error) {
    return failure(error.message)
  }
  return success(data)
}

/**
 * Finds multiple profiles by their auth_ids
 * @param authIds - Array of auth IDs to find profiles for
 */
export async function findByAuthIds(authIds: string[]): Promise<Result<Profile[]>> {
  if (authIds.length === 0) {
    return success([]);
  }
  
  const supabase = await createClient()
  const { data, error } = await supabase
    .from(TABLES.PROFILES)
    .select('*')
    .in('auth_id', authIds)

  if (error) {
    return failure(error.message)
  }
  return success(data ?? [])
}

