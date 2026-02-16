const MATCHES_API_URL = "https://twitchassblast.com/api/data/matches";
const MARIOBASEBALL_MATCHES_URL = "https://mariobaseball.tv/api/data/matches";

export type Match = {
  matchId: string;
  status: string;
  scheduledDate: string;
  team1Id: string | null;
  team2Id: string | null;
  eventName: string;
  matchesPerEvent: number;
  statsComplete: boolean;
};

/**
 * Fetches the list of matches from the external API.
 * @returns Promise resolving to the array of matches
 * @throws Error if the request fails or response is not ok
 */
export async function fetchMatches(): Promise<Match[]> {
  const response = await fetch(MATCHES_API_URL, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(
      `Failed to fetch matches: ${response.status} ${response.statusText}`
    );
  }

  const data = (await response.json()) as Match[];
  return data;
}

/**
 * Fetches the list of matches from mariobaseball.tv with status=confirmed.
 * Used by the dev data import tool (GET mariobaseball.tv/api/data/matches?status=confirmed).
 */
export async function fetchMatchesMarioBaseballConfirmed(): Promise<Match[]> {
  const url = `${MARIOBASEBALL_MATCHES_URL}?status=confirmed`;
  const response = await fetch(url, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(
      `Failed to fetch matches: ${response.status} ${response.statusText}`
    );
  }

  const data = (await response.json()) as Match[];
  return data;
}

/**
 * Fetches matches from the API and returns only those scheduled after the given date.
 * @param afterDate - Date string in format "2026-01-23 01:46:46.466+00"
 * @returns Promise resolving to matches with scheduledDate > afterDate
 */
export async function fetchMatchesAfter(
  afterDate: string
): Promise<Match[]> {
  const matches = await fetchMatches();
  const afterTime = new Date(afterDate).getTime();
  return matches.filter(
    (match) => new Date(match.scheduledDate).getTime() > afterTime
  );
}

/**
 * Fetches matches from the API and returns only those scheduled after the given date
 * and with statsComplete === true (stats ready for ingest).
 */
export async function fetchMatchesAfterWithStatsComplete(
  afterDate: string
): Promise<Match[]> {
  const matches = await fetchMatchesAfter(afterDate);
  return matches.filter((match) => match.statsComplete === true);
}
