import { ProfileInsert } from "@/lib/types";
import { create, findByAuthId } from "@/lib/database/queries/profiles_queries";

export async function createNewProfile(authId: string, email: string, name: string) {
  const newProfile: ProfileInsert = {
    auth_id: authId,
    name: name,
    email: email,
    role: "user",
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await create(newProfile);
  return { data, error };
}

export async function getProfile(authId: string) {
  const { data, error } = await findByAuthId(authId);

  if (error) {
    return { data: null, error: error };
  }

  if (!data) {
    return { data: null, error: "Profile not found" };
  }

  return { data, error };
}
