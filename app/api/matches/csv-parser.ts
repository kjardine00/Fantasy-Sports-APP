/**
 * Types for the match API response (matches-{matchId}.json structure).
 */
export interface MatchGamesResponse {
  game1?: string;
  game2?: string;
  game3?: string;
  [key: string]: string | undefined;
}

export interface MatchResponse {
  matchId: string;
  status: string;
  scheduledDate: string;
  team1Id: string;
  team2Id: string;
  eventName: string;
  matchesPerEvent: number;
  statsComplete: boolean;
  games: MatchGamesResponse;
}

export interface ExtractedGame {
  gameKey: string;
  csvData: string;
}

export function parseGameCsvToJson(csvString: string): Record<string, string | number>[] {
  const trimmed = csvString.trim();
  if (!trimmed) return [];

  const lines = trimmed.split("\n").filter((line) => line.length > 0);
  if (lines.length < 2) return [];

  const headers = parseCsvLine(lines[0]);
  const result: Record<string, string | number>[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseCsvLine(lines[i]);
    const row: Record<string, string | number> = {};
    for (let j = 0; j < headers.length; j++) {
      const key = headers[j]?.trim() ?? `column_${j}`;
      const raw = values[j];
      row[key] = coerceValue(raw);
    }
    result.push(row);
  }

  return result;
}

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === "," && !inQuotes) {
      result.push(current);
      current = "";
    } else {
      current += char;
    }
  }
  result.push(current);
  return result;
}

function coerceValue(raw: string | undefined): string | number {
  const s = (raw ?? "").trim();
  if (s === "") return s;
  const num = Number(s);
  if (!Number.isNaN(num) && String(num) === s) return num;
  return s;
}

export function extractGamesFromMatchResponse(
  matchResponse: MatchResponse
): ExtractedGame[] {
  const games = matchResponse.games;
  if (!games || typeof games !== "object") return [];

  const extracted: ExtractedGame[] = [];
  const keys = Object.keys(games).filter(
    (k) => k.startsWith("game") && typeof games[k] === "string"
  );
  keys.sort((a, b) => {
    const numA = parseInt(a.replace(/\D/g, ""), 10) || 0;
    const numB = parseInt(b.replace(/\D/g, ""), 10) || 0;
    return numA - numB;
  });

  for (const gameKey of keys) {
    const csvData = games[gameKey];
    if (csvData && csvData.trim().length > 0) {
      extracted.push({ gameKey, csvData });
    }
  }

  return extracted;
}

export function matchResponseToParsedGames(
  matchResponse: MatchResponse
): Record<string, Record<string, string | number>[]> {
  const extracted = extractGamesFromMatchResponse(matchResponse);
  const result: Record<string, Record<string, string | number>[]> = {};

  for (const { gameKey, csvData } of extracted) {
    result[gameKey] = parseGameCsvToJson(csvData);
  }

  return result;
}
