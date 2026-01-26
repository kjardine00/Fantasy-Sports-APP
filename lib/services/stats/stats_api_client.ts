const BASE_URL = "https://twitchassblast.com/api/data";

export interface TeamStatsCharacter {
  characterId: number;
  characterName: string;
  characterLogo: string;
  // Hitting stats
  singles: number;
  doubles: number;
  triples: number;
  homeRuns: number;
  runsBattedIn: number;
  walks: number;
  runs: number;
  steals: number;
  strikeOuts: number; // batting
  sacrificeFlys: number;
  successfulBunts: number;
  gidp: number;
  // Pitching stats
  earnedRuns: number;
  walksAllowed: number;
  hitsAllowed: number;
  strikeoutsPitching: number;
  wins: number;
  inningsPitched: number;
  battersHit: number;
  walksHit: number;
  // Fielding stats
  bigPlays: number;
  bobbles: number;
  wallJumps: number;
  // Metadata
  dateUpdated: string;
  teamId: string;
}

export interface TeamStatsResponse {
  data: Array<{
    teamId: string;
    team: {
      teamId: string;
      ownerName: string;
      character1?: TeamStatsCharacter;
      character2?: TeamStatsCharacter;
      character3?: TeamStatsCharacter;
      character4?: TeamStatsCharacter;
      character5?: TeamStatsCharacter;
      character6?: TeamStatsCharacter;
      character7?: TeamStatsCharacter;
      character8?: TeamStatsCharacter;
      character9?: TeamStatsCharacter;
      character10?: TeamStatsCharacter;
    };
  }>;
}

export class StatsApiClient {
  static async fetchTeamStats(): Promise<TeamStatsResponse> {
    const response = await fetch(`${BASE_URL}/teams-stats`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`❌ Failed to fetch team stats: ${response.statusText}`);
    }

    return response.json();
  }

  static extractCharacters(teamStats: TeamStatsResponse): TeamStatsCharacter[] {
    const characters: TeamStatsCharacter[] = [];

    for (const team of teamStats.data) {
      const teamData = team.team;
      // Extract characters 1-10 (some teams may have 10 characters)
      for (let i = 1; i <= 10; i++) {
        const character = teamData[`character${i}` as keyof typeof teamData] as TeamStatsCharacter | undefined;
        if (character) {
          characters.push(character);
        }
      }
    }

    return characters;
  }
}
