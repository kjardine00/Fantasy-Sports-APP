const MATCH_BY_ID_API_BASE = "https://twitchassblast.com/api/data/matches";

export type MatchWithGames = {
  matchId: string;
  status: string;
  scheduledDate: string;
  team1Id: string | null;
  team2Id: string | null;
  eventName: string;
  matchesPerEvent: number;
  statsComplete: boolean;
  games: Record<string, string>;
};

/**
 * Fetches a single match by ID from the external API.
 * @param matchId - The match UUID to fetch
 * @returns Promise resolving to the match with games data
 * @throws Error if the request fails or response is not ok
 */
export async function fetchMatchByMatchId(
  matchId: string
): Promise<MatchWithGames> {
  const url = `${MATCH_BY_ID_API_BASE}/${matchId}`;

  const response = await fetch(url, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    let body = "";
    try {
      body = await response.text();
    } catch {
      // ignore
    }
    const isNotFound = response.status === 400 || response.status === 404;
    const hint = body ? ` — ${body.slice(0, 200)}` : "";
    if (isNotFound) {
      throw new Error(
        `Match not found or no longer available for this ID (API returned ${response.status})${hint}`
      );
    }
    throw new Error(
      `Failed to fetch match ${matchId}: ${response.status} ${response.statusText}${hint}`
    );
  }

  const data = (await response.json()) as MatchWithGames;
  return data;
}
