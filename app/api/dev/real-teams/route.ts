import { NextResponse } from "next/server";
import { requireDevUser } from "@/lib/dev-auth";
import { findAll } from "@/lib/database/queries/real_teams_queries";

/**
 * GET /api/dev/real-teams
 * Returns real_teams rows (id, api_uuid, name, etc.) for API team ID lookup in the data import tool.
 */
export async function GET() {
  const forbidden = await requireDevUser();
  if (forbidden) return forbidden;
  const result = await findAll();
  if (result.error) {
    return NextResponse.json(
      { success: false, error: result.error },
      { status: 500 }
    );
  }
  return NextResponse.json({ success: true, data: result.data ?? [] });
}
