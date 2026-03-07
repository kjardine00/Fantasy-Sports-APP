import { NextResponse } from "next/server";
import { requireDevUser } from "@/lib/dev-auth";
import { findAll } from "@/lib/database/queries/players_queries";
import type { DevPlayer } from "@/app/dev/components/types";

/**
 * GET /api/dev/players
 * Returns players as DevPlayer[] (id, name, team, team_id, nickname) for the data import dropdowns.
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
  const rows = result.data ?? [];
  const data: DevPlayer[] = rows.map((p) => ({
    id: p.id,
    name: p.name,
    team: p.team,
    team_id: p.team_id ?? undefined,
    nickname: (p as { nickname?: string | null }).nickname ?? undefined,
    character_id: p.character_id ?? undefined,
  }));
  return NextResponse.json({ success: true, data });
}
