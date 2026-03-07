import { NextResponse } from "next/server";
import { requireDevUser } from "@/lib/dev-auth";
import {
  findAllMatchUuidsWithServiceRole,
  upsertManyWithServiceRole,
} from "@/lib/database/queries/api_matches_queries";

/**
 * GET /api/dev/api-matches
 * Returns stored match UUIDs from api_matches so "Pull matches" can filter already-imported matches.
 * Uses service role to read api_matches.
 */
export async function GET() {
  const forbidden = await requireDevUser();
  if (forbidden) return forbidden;
  const result = await findAllMatchUuidsWithServiceRole();
  if (result.error) {
    return NextResponse.json(
      { success: false, error: result.error },
      { status: 500 }
    );
  }
  return NextResponse.json({ success: true, data: result.data ?? [] });
}

/**
 * POST /api/dev/api-matches
 * Phase 5.2: Insert one match into api_matches (match_uuid, team1_id, team2_id).
 * Body: { match_uuid: string, team1_id: string, team2_id: string }
 */
export async function POST(request: Request) {
  const forbidden = await requireDevUser();
  if (forbidden) return forbidden;
  let body: { match_uuid?: string; team1_id?: string; team2_id?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid JSON" },
      { status: 400 }
    );
  }
  const match_uuid = typeof body.match_uuid === "string" ? body.match_uuid : "";
  const team1_id = typeof body.team1_id === "string" ? body.team1_id : "";
  const team2_id = typeof body.team2_id === "string" ? body.team2_id : "";
  if (!match_uuid) {
    return NextResponse.json(
      { success: false, error: "match_uuid is required" },
      { status: 400 }
    );
  }
  const result = await upsertManyWithServiceRole([
    { match_uuid, team1_id, team2_id },
  ]);
  if (result.error) {
    return NextResponse.json(
      { success: false, error: result.error },
      { status: 500 }
    );
  }
  return NextResponse.json({
    success: true,
    data: result.data ?? [],
    count: (result.data ?? []).length,
  });
}
