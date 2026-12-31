import { NextRequest, NextResponse } from "next/server";

/**
 * Weekly matchup cron is unused in the local demo.
 * CRON_SECRET is left unused; this route does not call a hosted backend.
 */
export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret) {
    return NextResponse.json(
      { error: "Server configuration error" },
      { status: 500 }
    );
  }

  if (authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json({
    success: true,
    message: "Local demo data does not run hosted weekly updates",
    timestamp: new Date().toISOString(),
  });
}
