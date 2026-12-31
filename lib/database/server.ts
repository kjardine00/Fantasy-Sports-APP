/**
 * Supabase server clients were replaced by the local JSON + localStorage layer.
 * These stubs remain so leftover imports fail loudly instead of calling a hosted backend.
 */
export async function createClient() {
  throw new Error("Supabase has been replaced by the local demo data layer");
}

export function createServiceRoleClient() {
  throw new Error("Supabase has been replaced by the local demo data layer");
}
