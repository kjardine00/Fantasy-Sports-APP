/**
 * Parses the sample match response and writes the result to a JSON file.
 * Run: npm run parse-match-sample
 *
 * Reads: api_responses/matches-{matchId}.json
 * Writes: api_responses/parsed-match-games.json
 */

import { readFile, writeFile } from "fs/promises";
import path from "path";
import {
  matchResponseToParsedGames,
  type MatchResponse,
} from "../app/api/matches/csv-parser";

async function main() {
  const root = process.cwd();
  const inputPath = path.join(root, "api_responses", "matches-{matchId}.json");
  const outputPath = path.join(root, "api_responses", "parsed-match-games.json");

  const raw = await readFile(inputPath, "utf-8");
  const match = JSON.parse(raw) as MatchResponse;
  const parsed = matchResponseToParsedGames(match);

  await writeFile(outputPath, JSON.stringify(parsed, null, 2), "utf-8");
  console.log("Wrote parsed games to:", outputPath);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
