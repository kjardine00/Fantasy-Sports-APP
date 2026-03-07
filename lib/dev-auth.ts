import { getCurrentUser } from "@/lib/contexts/UserContext";
import { NextResponse } from "next/server";

const DEV_ALLOWED_EMAIL =
  process.env.DEV_ALLOWED_EMAIL ?? "kjardine00@gmail.com";

/**
 * Server-side check: only the allowed dev user (signed in with DEV_ALLOWED_EMAIL) can access /dev and /api/dev.
 * Use in layout for redirect; use requireDevUser() in API routes for 403.
 */
export async function getDevUserIfAllowed() {
  const { user, isAuthenticated } = await getCurrentUser();
  if (!isAuthenticated || !user?.email || user.email !== DEV_ALLOWED_EMAIL) {
    return null;
  }
  return user;
}

/**
 * Use at the start of API route handlers under /api/dev.
 * If the request is not from the allowed dev user, returns a 403 NextResponse; otherwise returns null (proceed).
 */
export async function requireDevUser(): Promise<NextResponse | null> {
  const user = await getDevUserIfAllowed();
  if (!user) {
    return NextResponse.json(
      { success: false, error: "Forbidden" },
      { status: 403 }
    );
  }
  return null;
}
