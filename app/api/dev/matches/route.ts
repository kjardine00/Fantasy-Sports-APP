import { NextResponse } from "next/server";
import { requireDevUser } from "@/lib/dev-auth";
import { fetchMatchesMarioBaseballConfirmed } from "@/app/api/matches/requests/matches";

/**
 * GET /api/dev/matches
 * Proxies mariobaseball.tv/api/data/matches?status=confirmed for the dev data import tool.
 */
export async function GET() {
  const forbidden = await requireDevUser();
  if (forbidden) return forbidden;
  try {
    const matches = await fetchMatchesMarioBaseballConfirmed();
    return NextResponse.json({ success: true, data: matches });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch matches";
    console.error("Failed to fetch dev matches:", error);
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
