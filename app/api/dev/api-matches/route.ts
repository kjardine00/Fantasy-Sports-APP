import { NextResponse } from "next/server";
import { findAllMatchUuidsWithServiceRole } from "@/lib/database/queries/api_matches_queries";

/**
 * GET /api/dev/api-matches
 * Returns stored match UUIDs from api_matches so "Pull matches" can filter already-imported matches.
 * Uses service role to read api_matches.
 */
export async function GET() {
  const result = await findAllMatchUuidsWithServiceRole();
  if (result.error) {
    return NextResponse.json(
      { success: false, error: result.error },
      { status: 500 }
    );
  }
  return NextResponse.json({ success: true, data: result.data ?? [] });
}
