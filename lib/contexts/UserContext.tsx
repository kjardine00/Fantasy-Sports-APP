import { findByAuthId } from "@/lib/database/queries/profiles_queries";
import { Profile } from "@/lib/types";
import { AuthUser } from "@/lib/types/auth_types";
import { getLocalAuthUser } from "@/lib/local-db/session";
import { ensureLocalDatabase } from "@/lib/local-db/store";

export type UserContextType = {
  user: AuthUser | null;
  profile: Profile | null;
  isAuthenticated: boolean;
};

export async function getCurrentUser(): Promise<UserContextType> {
  ensureLocalDatabase();
  const user = getLocalAuthUser();

  if (!user) {
    return {
      user: null,
      profile: null,
      isAuthenticated: false,
    };
  }

  const { data: profile, error: profileError } = await findByAuthId(user.id);

  if (profileError || !profile) {
    return {
      user,
      profile: null,
      isAuthenticated: true,
    };
  }

  return {
    user,
    profile,
    isAuthenticated: true,
  };
}

export async function requireAuth() {
  const { user, profile, isAuthenticated } = await getCurrentUser();

  if (!isAuthenticated || !user) {
    throw new Error("Authentication required");
  }

  return { user, profile };
}
