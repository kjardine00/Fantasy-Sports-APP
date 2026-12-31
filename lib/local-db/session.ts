import type { AuthUser } from "@/lib/types/auth_types";
import { LOCAL_SESSION_STORAGE_KEY } from "./ids";
import { getDemoSeedMeta } from "./seed";
import { emitLocalDbChange } from "./events";

export type LocalSession = {
  userId: string;
};

function canUseLocalStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function getLocalSession(): LocalSession | null {
  if (!canUseLocalStorage()) return null;
  try {
    const raw = window.localStorage.getItem(LOCAL_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LocalSession;
    if (!parsed?.userId) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function setLocalSession(userId: string): void {
  if (!canUseLocalStorage()) return;
  window.localStorage.setItem(
    LOCAL_SESSION_STORAGE_KEY,
    JSON.stringify({ userId } satisfies LocalSession)
  );
  emitLocalDbChange();
}

export function clearLocalSession(): void {
  if (!canUseLocalStorage()) return;
  window.localStorage.removeItem(LOCAL_SESSION_STORAGE_KEY);
  emitLocalDbChange();
}

export function getLocalAuthUser(): AuthUser | null {
  const session = getLocalSession();
  if (!session) return null;
  return {
    id: session.userId,
    email: null,
  };
}

export function signInDemoUser(): AuthUser {
  const { authId } = getDemoSeedMeta();
  setLocalSession(authId);
  return { id: authId, email: null };
}

export function getDemoAuthUser(): AuthUser {
  return { id: getDemoSeedMeta().authId, email: null };
}
