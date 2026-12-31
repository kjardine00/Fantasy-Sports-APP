import { signInDemoUser, clearLocalSession } from "@/lib/local-db/session";
import { ensureLocalDatabase } from "@/lib/local-db/store";
import { getCurrentUser } from "@/lib/contexts/UserContext";

export async function login(_prevState: any, _formData: FormData) {
  ensureLocalDatabase();
  signInDemoUser();
  return { success: true, error: undefined as string | undefined };
}

export async function signup(_prevState: any, _formData: FormData) {
  // Demo identity only. Do not collect emails.
  ensureLocalDatabase();
  signInDemoUser();
  return { success: true, error: undefined as string | undefined };
}

export async function logout() {
  clearLocalSession();
  if (typeof window !== "undefined") {
    window.location.href = "/";
  }
}

export async function verifyAuth() {
  const { user, isAuthenticated } = await getCurrentUser();
  return { authenticated: isAuthenticated, userId: user?.id };
}

export async function resendConfirmationEmail(_email: string) {
  return { success: true, error: undefined as string | undefined };
}
