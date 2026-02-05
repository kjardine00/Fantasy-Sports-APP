import { NextRequest, NextResponse } from "next/server";
import { createServiceRoleClient } from "@/lib/database/server";
import { TABLES } from "@/lib/database/tables";
import { calculateWeekNumber } from "@/lib/services/stats/week-calculator";

/**
 * Cron: Update matchup winners for the week that just ended, then advance the weeks table.
 * Schedule: "0 0 * * 1" = Monday 00:00 UTC (Sunday night in US, e.g. 7pm ET / 4pm PT).
 * 1. Calls edge function update-matchup-winners for that week.
 * 2. Updates weeks table: current row gets week_number + 1, start_at = now(), end_at = now() + 7 days.
 */
export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret) {
    console.error("CRON_SECRET is not set");
    return NextResponse.json(
      { error: "Server configuration error" },
      { status: 500 }
    );
  }

  if (authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    return NextResponse.json(
      { error: "NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY not set" },
      { status: 500 }
    );
  }

  // Week that just ended = yesterday's week (cron runs at start of new week)
  const yesterday = new Date();
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  const weekNumber = calculateWeekNumber(yesterday.toISOString());

  if (weekNumber === null) {
    return NextResponse.json({
      success: true,
      message: "No update needed: date is before season start",
      week_number: null,
      timestamp: new Date().toISOString(),
    });
  }

  try {
    const res = await fetch(
      `${supabaseUrl}/functions/v1/update-matchup-winners`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${serviceRoleKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ week_number: weekNumber }),
      }
    );

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      console.error("update-matchup-winners edge function error:", data);
      return NextResponse.json(
        {
          success: false,
          error: data.error ?? "Edge function failed",
          week_number: weekNumber,
          timestamp: new Date().toISOString(),
        },
        { status: 502 }
      );
    }

    // Advance weeks table: week_number + 1, start_at = now(), end_at = 7 days from now()
    const supabase = createServiceRoleClient();
    const { data: currentWeek, error: fetchError } = await supabase
      .from(TABLES.WEEKS)
      .select("week_number")
      .order("week_number", { ascending: false })
      .limit(1)
      .maybeSingle();

    let weeksUpdated: number | null = null;
    if (!fetchError && currentWeek) {
      const now = new Date();
      const endAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
      const { error: updateError } = await supabase
        .from(TABLES.WEEKS)
        .update({
          week_number: currentWeek.week_number + 1,
          start_at: now.toISOString(),
          end_at: endAt.toISOString(),
        })
        .eq("week_number", currentWeek.week_number);

      if (!updateError) {
        weeksUpdated = currentWeek.week_number + 1;
      } else {
        console.error("weeks table update error:", updateError);
      }
    }

    // Unlock all roster rows for the new week (managers can edit lineups again)
    const { error: unlockError } = await supabase
      .from(TABLES.ROSTERS)
      .update({
        locked: false,
      })
      .neq("id", "00000000-0000-0000-0000-000000000000"); // match all rows

    if (unlockError) {
      console.error("rosters unlock error:", unlockError);
    }

    return NextResponse.json({
      success: true,
      week_number: weekNumber,
      rows_updated: data.rows_updated ?? data,
      weeks_advanced_to: weeksUpdated ?? undefined,
      rosters_unlocked: !unlockError,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error in update-matchup-winners cron:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
        week_number: weekNumber,
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
