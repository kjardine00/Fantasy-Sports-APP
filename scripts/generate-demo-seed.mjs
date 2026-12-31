/**
 * Generates table-shaped JSON under data/demo-seed/ for the public portfolio demo.
 * Run: node scripts/generate-demo-seed.mjs
 *
 * Player names follow lib/constants/character-data.ts (incl. Bowser Jr alias).
 * Real team names follow lib/constants/real-team-assets.ts.
 */

import { createHash } from "crypto";
import { mkdirSync, writeFileSync, readFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const OUT = join(ROOT, "data", "demo-seed");

const NAMESPACE = Buffer.from("6ba7b8109dad11d180b4c04fd430c8", "hex");

function uuid5(name) {
  const hash = createHash("sha1").update(NAMESPACE).update(name, "utf8").digest();
  hash[6] = (hash[6] & 0x0f) | 0x50;
  hash[8] = (hash[8] & 0x3f) | 0x80;
  const hex = hash.toString("hex").slice(0, 32);
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20, 32),
  ].join("-");
}

/** character-data.ts char_id by canonical name key */
const CHAR_IDS = {
  Mario: 0,
  Luigi: 1,
  DK: 2,
  Diddy: 3,
  Peach: 4,
  Daisy: 5,
  Yoshi: 6,
  "Baby Mario": 7,
  "Baby Luigi": 8,
  Bowser: 9,
  "Bowser(R)": 54,
  Wario: 10,
  Waluigi: 11,
  "Koopa(G)": 12,
  "Toad(R)": 13,
  Boo: 14,
  Toadette: 15,
  "Shy Guy(R)": 16,
  Birdo: 17,
  Monty: 18,
  "Bowser Jr": 19,
  "Paratroopa(R)": 20,
  "Pianta(B)": 21,
  "Pianta(R)": 22,
  "Pianta(Y)": 23,
  "Noki(B)": 24,
  "Noki(R)": 25,
  "Noki(G)": 26,
  "Bro(H)": 27,
  Toadsworth: 28,
  "Toad(B)": 29,
  "Toad(Y)": 30,
  "Toad(G)": 31,
  "Toad(P)": 32,
  "Magikoopa(B)": 33,
  "Magikoopa(R)": 34,
  "Magikoopa(G)": 35,
  "Magikoopa(Y)": 36,
  "King Boo": 37,
  Petey: 38,
  Dixie: 39,
  Goomba: 40,
  Paragoomba: 41,
  "Koopa(R)": 42,
  "Paratroopa(G)": 43,
  "Shy Guy(B)": 44,
  "Shy Guy(Y)": 45,
  "Shy Guy(G)": 46,
  "Shy Guy(Bk)": 47,
  "Dry Bones(Gy)": 48,
  "Dry Bones(G)": 49,
  "Dry Bones(R)": 50,
  "Dry Bones(B)": 51,
  "Bro(F)": 52,
  "Bro(B)": 53,
};

function normalizePlayerName(raw) {
  const t = raw.trim();
  if (t === "Bowser Jr.") return "Bowser Jr";
  if (t === "Bro(R)") return "Bro(F)";
  return t;
}

const TEAM_LIST_TO_ASSET = {
  "The Domolition Crew": "Domolition Crew",
  "Lightorious Swingers": "Lightorious Swingers",
  "CJYA Monkeys": "CJYA Monkeys",
  Virgins: "Virgins",
  "Wishlist Bobo's Big Tower BC": "Wishlist Bobo's Big Tower BC",
  Aglets: "Aglets",
  "Andy's Fandys": "Andy's Fandys",
  "DGR Dingers": "DGR Dingers",
  "Wet Blankets": "Wet Blankets",
  "Phillie Cheesesteaks": "Phillie Cheesesteaks",
  "Golf Rules": "Golf Rules",
  "Moarf23 Lobsters": "Moarf23 Lobsters",
  "Vswed Bombers": "Vswed Bombers",
  "Oogy Gooners": "Oogy Gooners",
};

const TEAM_UUID_BY_ASSET = {
  "DGR Dingers": "0a2f4148-c85d-4b81-86d1-07950de1ce1f",
  "Lightorious Swingers": "fe58bf16-07b6-470b-b3cf-39f6d8ad448c",
  "Phillie Cheesesteaks": "039efa95-cf20-4aab-9952-f0e2e3526fad",
  Virgins: "1a7a543f-7509-4dc8-9be0-4423fc8f6eb6",
  "Vswed Bombers": "5abfc3f5-c63d-4e54-a89a-558d66652010",
  "Oogy Gooners": "e8dae15e-f3f6-4160-ace6-91c1ef5074af",
  "Wet Blankets": "d9e6343b-0f72-4e31-adf3-764f32555719",
  "Andy's Fandys": "e69658bc-d195-4d81-939b-7eb3de5f9c1a",
  "Golf Rules": "76736766-b56f-4532-878c-8851ddd1fd0c",
  "Moarf23 Lobsters": "29a9f98b-291e-4633-a9ad-686d22bb6ae5",
  "CJYA Monkeys": "4cffac55-fd2c-4d10-8e1c-220d08595d70",
  "Wishlist Bobo's Big Tower BC": "1c03406b-1941-4e47-9b02-396d42164499",
  Aglets: "5afd0d12-be9b-4183-88ad-4d5be4dbe803",
  "Domolition Crew": "861ef706-2b6c-45f3-9051-a5cdc91ab487",
};

/** season2.json teamName (short) → asset name */
const API_SHORT_TO_ASSET = {
  Bombers: "Vswed Bombers",
  Virgins: "Virgins",
  "Golf Rules": "Golf Rules",
  Aglets: "Aglets",
  Dingers: "DGR Dingers",
  Fandys: "Andy's Fandys",
  Cheesesteaks: "Phillie Cheesesteaks",
  "Domolition Crew": "Domolition Crew",
  Monkeys: "CJYA Monkeys",
  "Oogy Gooners": "Oogy Gooners",
  "Wishlist Bobo's Big Tower": "Wishlist Bobo's Big Tower BC",
  Lobsters: "Moarf23 Lobsters",
  Swingers: "Lightorious Swingers",
  "Wet Blankets": "Wet Blankets",
};

const TS = "2026-02-08T00:00:00.000Z";

/** Fantasy manager display names (avoid real streamer / owner handles). */
const MANAGER_NAME_POOL = [
  "Abigail",
  "Alice",
  "Amelia",
  "Anna",
  "Audrey",
  "Beatrice",
  "Caroline",
  "Catherine",
  "Charlotte",
  "Claire",
  "Clara",
  "Eleanor",
  "Elizabeth",
  "Emily",
  "Evelyn",
  "Grace",
  "Hannah",
  "Jane",
  "Josephine",
  "Julia",
  "Lucy",
  "Margaret",
  "Mary",
  "Rose",
  "Sarah",
  "Alexander",
  "Andrew",
  "Arthur",
  "Benjamin",
  "Charles",
  "Christopher",
  "Daniel",
  "David",
  "Edward",
  "George",
  "Henry",
  "Jack",
  "James",
  "John",
  "Joseph",
  "Matthew",
  "Michael",
  "Nicholas",
  "Oliver",
  "Paul",
  "Peter",
  "Robert",
  "Samuel",
  "Thomas",
  "William",
];

function seededShuffle(items, seedLabel) {
  const arr = [...items];
  let h = 0;
  for (const c of seedLabel) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  for (let i = arr.length - 1; i > 0; i--) {
    h = (h * 1103515245 + 12345) >>> 0;
    const j = h % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** Nine unique names (manager slots 1–9); stable across regenerations. */
const MANAGER_DISPLAY_NAMES = seededShuffle(
  MANAGER_NAME_POOL,
  "fantasy-mssb-demo-manager-names-v1"
).slice(0, 9);

function managerDisplayName(managerSlot) {
  if (managerSlot < 1 || managerSlot > 9) {
    throw new Error(`Invalid manager slot: ${managerSlot}`);
  }
  return MANAGER_DISPLAY_NAMES[managerSlot - 1];
}

const COMMISSIONER_MANAGER_NAME = managerDisplayName(1);
function botManagerName(botIndex) {
  return managerDisplayName(botIndex + 2);
}
function fantasyTeamName(teamNumber) {
  return `Team ${teamNumber}`;
}

function parseCharacterList(text) {
  const teams = [];
  let current = null;
  for (const line of text.split("\n")) {
    const teamMatch = line.match(/^"(.+)"$/);
    if (teamMatch) {
      current = { listName: teamMatch[1], players: [] };
      teams.push(current);
      continue;
    }
    if (current && line.trim()) {
      current.players.push(normalizePlayerName(line));
    }
  }
  return teams;
}

function loadApiTeamMeta() {
  const raw = JSON.parse(readFileSync(join(ROOT, "teams season2.json"), "utf8"));
  const map = {};
  for (const row of raw.data) {
    const team = row.team;
    const short = team.teamName;
    const asset = API_SHORT_TO_ASSET[short] ?? short;
    map[asset] = {
      api_uuid: row.teamId,
      manager: team.ownerName,
      stadium: team.stadiumName,
      twitch_link: `https://twitch.tv/${team.ownerName}`,
      rio_username: team.ownerName,
    };
  }
  return map;
}

function calcScores(stats) {
  const n = (k) => stats[k] ?? 0;
  const hitter =
    n("singles") * 1 +
    n("doubles") * 2 +
    n("triples") * 3 +
    n("homeruns") * 4 +
    n("successfulbunts") * 0.5 +
    n("sacrificeflys") * 0.5 +
    n("strikeouts") * -2 +
    n("walks") * 1 +
    n("walkshit") * 1 +
    n("runsbattedin") * 1 +
    n("runs") * 1 +
    n("gidp") * -2 +
    n("steals") * 2;
  const pitching =
    n("earnedruns") * -1 +
    n("walksallowed") * -0.3 +
    n("battershit") * -0.3 +
    n("hitsallowed") * -0.3 +
    n("outspitched") * 0.3 +
    n("strikeoutspitching") * 2 +
    n("wins") * 3;
  const fielder =
    n("bigplays") * 3 + n("bobbles") * -1 + n("walljumps") * 5;
  return {
    hitter_score: Math.round(hitter * 100) / 100,
    pitching_score: Math.round(pitching * 100) / 100,
    fielder_points: Math.round(fielder * 100) / 100,
    total_points: Math.round((hitter + pitching + fielder) * 100) / 100,
  };
}

function pseudoStats(playerId, week) {
  let h = 0;
  for (const c of playerId + String(week)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const r = (m) => ((h = (h * 1103515245 + 12345) >>> 0) % m);
  return {
    singles: r(4),
    doubles: r(2),
    triples: r(2) === 0 ? 1 : 0,
    homeruns: r(5) === 0 ? 1 : 0,
    successfulbunts: 0,
    sacrificeflys: r(2),
    strikeouts: r(3),
    walks: r(3),
    walkshit: 0,
    runsbattedin: r(4),
    runs: r(3),
    gidp: r(4) === 0 ? 1 : 0,
    steals: r(2),
    earnedruns: r(3),
    walksallowed: r(3),
    battershit: r(2),
    hitsallowed: r(4),
    outspitched: 6 + r(9),
    strikeoutspitching: r(5),
    wins: r(3) === 0 ? 1 : 0,
    bigplays: r(2),
    bobbles: r(3),
    walljumps: r(8) === 0 ? 1 : 0,
  };
}

function rotateMembers(members, week, startWeek) {
  const offset = (week - startWeek) % Math.max(1, members.length - 1);
  const rotated = [members[0]];
  for (let j = 1; j < members.length; j++) {
    const i = ((j - 1 + offset) % (members.length - 1)) + 1;
    rotated.push(members[i]);
  }
  return rotated;
}

function buildMatchups(leagueId, userIds, startWeek, endWeek) {
  const rows = [];
  const n = userIds.length;
  for (let week = startWeek; week <= endWeek; week++) {
    const order = rotateMembers(userIds, week, startWeek);
    const half = Math.floor(n / 2);
    for (let i = 0; i < half; i++) {
      const u1 = order[i];
      const u2 = order[n - 1 - i];
      rows.push({
        id: uuid5(`matchup|${leagueId}|${week}|${u1}|${u2}`),
        league_id: leagueId,
        week_number: week,
        user1_id: u1,
        user2_id: u2,
        user1_score: null,
        user2_score: null,
        winner_id: null,
        created_at: TS,
        updated_at: TS,
      });
    }
  }
  return rows;
}

function snakeOrder(nTeams, rounds) {
  const order = [];
  for (let r = 1; r <= rounds; r++) {
    const teams =
      r % 2 === 1
        ? [...Array(nTeams).keys()].map((i) => i + 1)
        : [...Array(nTeams).keys()]
            .map((i) => i + 1)
            .reverse();
    for (const t of teams) order.push({ round: r, teamSlot: t });
  }
  return order;
}

function writeTable(name, rows) {
  writeFileSync(join(OUT, `${name}.json`), JSON.stringify(rows, null, 2) + "\n");
}

// ——— Build catalog ———
const charList = parseCharacterList(
  readFileSync(join(ROOT, "character list.md"), "utf8")
);
const apiMeta = loadApiTeamMeta();

const players = [];
for (const team of charList) {
  const assetName = TEAM_LIST_TO_ASSET[team.listName];
  if (!assetName) throw new Error(`Unknown team in character list: ${team.listName}`);
  const teamId = TEAM_UUID_BY_ASSET[assetName];
  team.players.forEach((name, idx) => {
    if (CHAR_IDS[name] === undefined) throw new Error(`Unknown player name: ${name}`);
    const id = uuid5(`player|${teamId}|${idx}|${name}`);
    players.push({
      id,
      name,
      nickname: null,
      team_id: teamId,
      team: assetName,
      season: 2,
      character_id: CHAR_IDS[name],
      singles: null,
      doubles: null,
      triples: null,
      homeruns: null,
      runs: null,
      runsbattedin: null,
      walks: null,
      strikeouts: null,
      steals: null,
      sacrificeflys: null,
      successfulbunts: null,
      walkshit: null,
      gidp: null,
      earnedruns: null,
      walksallowed: null,
      battershit: null,
      hitsallowed: null,
      outspitched: null,
      strikeoutspitching: null,
      wins: null,
      bigplays: null,
      bobbles: null,
      walljumps: null,
      inningspitched: null,
      updated_at: TS,
    });
  });
}

const realTeams = Object.entries(TEAM_UUID_BY_ASSET).map(([name, id]) => {
  const meta = apiMeta[name] ?? {
    api_uuid: null,
    manager: "community",
    stadium: "Mario Stadium",
    twitch_link: "https://twitch.tv",
    rio_username: "streamer",
  };
  return {
    id,
    name,
    manager: meta.manager,
    stadium: meta.stadium,
    twitch_link: meta.twitch_link,
    rio_username: meta.rio_username,
    api_uuid: meta.api_uuid,
    jersey: null,
    logo: null,
    created_at: TS,
    updated_at: TS,
  };
});

// ——— Identities ———
const demoAuthId = uuid5("auth|demo-visitor");
const demoProfileId = uuid5("profile|demo-visitor");
const commishAuthId = uuid5("auth|commissioner-domo");
const commishProfileId = uuid5("profile|commissioner-domo");

const botAuthIds = Array.from({ length: 8 }, (_, i) =>
  uuid5(`auth|draft-bot-${i + 1}`)
);
const botProfileIds = botAuthIds.map((_, i) => uuid5(`profile|draft-bot-${i + 1}`));

const profiles = [
  {
    id: demoProfileId,
    auth_id: demoAuthId,
    email: "demo@fantasy-mssb.local",
    name: "Demo Visitor",
    role: "user",
    created_at: TS,
    updated_at: TS,
  },
  {
    id: commishProfileId,
    auth_id: commishAuthId,
    email: "commissioner@fantasy-mssb.local",
    name: COMMISSIONER_MANAGER_NAME,
    role: "user",
    created_at: TS,
    updated_at: TS,
  },
  ...botAuthIds.map((authId, i) => ({
    id: botProfileIds[i],
    auth_id: authId,
    email: `draft-bot-${i + 1}@fantasy-mssb.local`,
    name: botManagerName(i),
    role: "user",
    created_at: TS,
    updated_at: TS,
  })),
];

const DEFAULT_TEAM_ICONS = [
  "/assets/DefaultTeams/Bowser-Monsters.png",
  "/assets/DefaultTeams/DK-Kongs.png",
  "/assets/DefaultTeams/Luigi-Gentlemen.png",
  "/assets/DefaultTeams/Mario-All-Stars.png",
];

// ——— Featured completed league (week 7, demo is member) ———
const leagueFeaturedId = uuid5("league|featured");
const shortCodeFeatured = "PLAY7";

const memberUserIds = [
  commishAuthId,
  demoAuthId,
  botAuthIds[0],
  botAuthIds[1],
];

const leagues = [
  {
    id: leagueFeaturedId,
    name: "Season 2 Showcase",
    owner_id: commishAuthId,
    short_code: shortCodeFeatured,
    draft_status: "completed",
    is_public: true,
    is_full: true,
    joined_members: 4,
    number_of_teams: 4,
    roster_size: 10,
    starting_players: 8,
    start_week: 1,
    created_at: TS,
    updated_at: TS,
  },
  {
    id: uuid5("league|joinable-1"),
    name: "Mushroom Cup Open",
    owner_id: botAuthIds[2],
    short_code: "JOIN01",
    draft_status: "not_started",
    is_public: true,
    is_full: false,
    joined_members: 3,
    number_of_teams: 6,
    roster_size: 10,
    starting_players: 8,
    start_week: null,
    created_at: TS,
    updated_at: TS,
  },
  {
    id: uuid5("league|joinable-2"),
    name: "Banana League Classic",
    owner_id: botAuthIds[3],
    short_code: "JOIN02",
    draft_status: "not_started",
    is_public: true,
    is_full: false,
    joined_members: 2,
    number_of_teams: 8,
    roster_size: 10,
    starting_players: 8,
    start_week: null,
    created_at: TS,
    updated_at: TS,
  },
];

const teamNamesFeatured = {
  [commishAuthId]: {
    team_name: fantasyTeamName(1),
    manager_name: COMMISSIONER_MANAGER_NAME,
  },
  [demoAuthId]: { team_name: fantasyTeamName(2), manager_name: "Demo Visitor" },
  [botAuthIds[0]]: {
    team_name: fantasyTeamName(3),
    manager_name: botManagerName(0),
  },
  [botAuthIds[1]]: {
    team_name: fantasyTeamName(4),
    manager_name: botManagerName(1),
  },
};

const leaguesMembers = [];
function addMember(leagueId, userId, opts) {
  leaguesMembers.push({
    id: uuid5(`member|${leagueId}|${userId}`),
    league_id: leagueId,
    user_id: userId,
    role: opts.role ?? "member",
    manager_name: opts.manager_name,
    team_name: opts.team_name,
    team_icon: opts.team_icon,
    league_number: opts.league_number,
    draft_pick_order: opts.draft_pick_order ?? null,
    status: "Joined",
    created_at: TS,
  });
}

memberUserIds.forEach((uid, idx) => {
  const meta = teamNamesFeatured[uid];
  addMember(leagueFeaturedId, uid, {
    role: uid === commishAuthId ? "commissioner" : "member",
    manager_name: meta.manager_name,
    team_name: meta.team_name,
    team_icon: DEFAULT_TEAM_ICONS[idx],
    league_number: idx + 1,
    draft_pick_order: idx + 1,
  });
});

// Joinable league members (partial)
const join1 = uuid5("league|joinable-1");
const join2 = uuid5("league|joinable-2");
[
  [join1, botAuthIds[2], 1, "commissioner", 2],
  [join1, botAuthIds[4], 2, "member", 4],
  [join1, botAuthIds[6], 3, "member", 6],
  [join2, botAuthIds[3], 1, "commissioner", 3],
  [join2, botAuthIds[5], 2, "member", 5],
].forEach(([lg, uid, num, role, botIndex]) => {
  addMember(lg, uid, {
    role,
    manager_name: botManagerName(botIndex),
    team_name: fantasyTeamName(num),
    team_icon: `/assets/DefaultTeams/Bowser-Blue-Shells.png`,
    league_number: num,
  });
});

// ——— Draft (featured league) ———
const draftId = uuid5(`draft|${leagueFeaturedId}`);
function joinableDraft(leagueId) {
  return {
    id: uuid5(`draft|${leagueId}`),
    league_id: leagueId,
    status: "not_started",
    current_pick: 1,
    current_round: 1,
    current_user_id: null,
    draft_order_type: "snake",
    total_rounds: 10,
    pick_time_limit_seconds: 90,
    // Runtime seed load writes a start inside the waiting-room window.
    scheduled_start: null,
    started_at: null,
    ended_at: null,
    pick_deadline: null,
    created_at: TS,
    updated_at: TS,
  };
}

const drafts = [
  {
    id: draftId,
    league_id: leagueFeaturedId,
    status: "completed",
    current_pick: 40,
    current_round: 10,
    current_user_id: null,
    draft_order_type: "snake",
    total_rounds: 10,
    pick_time_limit_seconds: 90,
    scheduled_start: TS,
    started_at: TS,
    ended_at: TS,
    pick_deadline: null,
    created_at: TS,
    updated_at: TS,
  },
  joinableDraft(join1),
  joinableDraft(join2),
];

const pool = [...players].sort((a, b) => a.name.localeCompare(b.name));
const snake = snakeOrder(4, 10);
const userByPickOrder = Object.fromEntries(
  memberUserIds.map((uid, i) => [i + 1, uid])
);

const draftPicks = [];
const rosters = [];
snake.forEach((slot, idx) => {
  const pickNumber = idx + 1;
  const userId = userByPickOrder[slot.teamSlot];
  const player = pool[idx];
  draftPicks.push({
    id: uuid5(`pick|${draftId}|${pickNumber}`),
    draft_id: draftId,
    league_id: leagueFeaturedId,
    user_id: userId,
    player_id: player.id,
    round: slot.round,
    pick_number: pickNumber,
    picked_at: TS,
    created_at: TS,
  });
  rosters.push({
    id: uuid5(`roster|${leagueFeaturedId}|${userId}|${player.id}`),
    league_id: leagueFeaturedId,
    user_id: userId,
    player_id: player.id,
    round: slot.round,
    pick_number: pickNumber,
    slot_role: "Bench",
    slot_number: null,
    locked: false,
    locked_at: null,
    locked_for_week: null,
    created_at: TS,
    updated_at: TS,
  });
});

// Lineup slots per user (by pick round order within team)
const picksByUser = {};
for (const p of draftPicks) {
  if (!picksByUser[p.user_id]) picksByUser[p.user_id] = [];
  picksByUser[p.user_id].push(p);
}
for (const uid of Object.keys(picksByUser)) {
  picksByUser[uid].sort((a, b) => a.pick_number - b.pick_number);
}

function lineupForUser(userId) {
  const picks = picksByUser[userId];
  const slots = [];
  if (picks[0])
    slots.push({ player_id: picks[0].player_id, slot_role: "Pitcher", slot_number: 0 });
  for (let i = 1; i <= 7 && i < picks.length; i++) {
    slots.push({
      player_id: picks[i].player_id,
      slot_role: "Active",
      slot_number: i - 1,
    });
  }
  for (let i = 8; i < picks.length; i++) {
    slots.push({ player_id: picks[i].player_id, slot_role: "Bench", slot_number: null });
  }
  return slots;
}

const rosterSnapshots = [];
const playerWeekly = [];
const draftedIds = new Set(draftPicks.map((p) => p.player_id));

for (const uid of memberUserIds) {
  const slots = lineupForUser(uid);
  for (let week = 1; week <= 7; week++) {
    for (const slot of slots) {
      const stats = pseudoStats(slot.player_id, week);
      const scores = calcScores(stats);
      let pw =
        playerWeekly.find(
          (r) => r.player_id === slot.player_id && r.week_number === week
        ) ?? null;
      if (!pw) {
        pw = {
          id: uuid5(`pw|${slot.player_id}|${week}`),
          player_id: slot.player_id,
          week_number: week,
          ...stats,
          ...scores,
          created_at: TS,
          updated_at: TS,
        };
        playerWeekly.push(pw);
      }
      let player_points = 0;
      if (slot.slot_role === "Active")
        player_points = pw.hitter_score + pw.fielder_points;
      else if (slot.slot_role === "Pitcher")
        player_points = pw.pitching_score + pw.fielder_points;
      rosterSnapshots.push({
        id: uuid5(`snap|${leagueFeaturedId}|${uid}|${week}|${slot.player_id}`),
        league_id: leagueFeaturedId,
        user_id: uid,
        week_number: week,
        player_id: slot.player_id,
        slot_role: slot.slot_role,
        slot_number: slot.slot_number,
        player_points,
        locked: week < 7,
        locked_at: week < 7 ? TS : null,
        created_at: TS,
      });
    }
  }
}

const matchups = buildMatchups(
  leagueFeaturedId,
  [...memberUserIds].sort(),
  1,
  7
);
for (const m of matchups) {
  const sum = (uid) =>
    rosterSnapshots
      .filter(
        (s) =>
          s.league_id === m.league_id &&
          s.week_number === m.week_number &&
          s.user_id === uid
      )
      .reduce((a, s) => a + (s.player_points ?? 0), 0);
  const s1 = Math.round(sum(m.user1_id) * 10) / 10;
  const s2 = Math.round(sum(m.user2_id) * 10) / 10;
  m.user1_score = s1;
  m.user2_score = s2;
  if (m.week_number < 7 || s1 !== s2) {
    m.winner_id =
      s1 > s2 ? m.user1_id : s2 > s1 ? m.user2_id : null;
  }
}

const weeks = [
  {
    week_number: 7,
    status: "active",
    start_at: "2026-03-23T00:00:00.000Z",
    end_at: "2026-03-29T23:59:59.000Z",
  },
];

const invites = [
  {
    id: uuid5("invite|join1"),
    league_id: join1,
    email: "",
    invited_by: botAuthIds[2],
    token: "DEMOJOIN01",
    status: "pending",
    invite_type: "general",
    max_uses: 6,
    current_uses: 0,
    expires_at: "2027-12-31T23:59:59.000Z",
    created_at: TS,
    accepted_at: null,
  },
  {
    id: uuid5("invite|join2"),
    league_id: join2,
    email: "",
    invited_by: botAuthIds[3],
    token: "DEMOJOIN02",
    status: "pending",
    invite_type: "general",
    max_uses: 8,
    current_uses: 0,
    expires_at: "2027-12-31T23:59:59.000Z",
    created_at: TS,
    accepted_at: null,
  },
  {
    id: uuid5("invite|featured"),
    league_id: leagueFeaturedId,
    email: "",
    invited_by: commishAuthId,
    token: "FEATURED1",
    status: "pending",
    invite_type: "general",
    max_uses: 4,
    current_uses: 4,
    expires_at: "2027-12-31T23:59:59.000Z",
    created_at: TS,
    accepted_at: null,
  },
];

const meta = {
  version: 1,
  generated_at: new Date().toISOString(),
  demo_auth_user_id: demoAuthId,
  demo_profile_id: demoProfileId,
  featured_league: {
    id: leagueFeaturedId,
    short_code: shortCodeFeatured,
    name: "Season 2 Showcase",
    current_week: 7,
    demo_member_role: "member",
  },
  draft_simulation_bot_auth_user_ids: botAuthIds,
  tables: [
    "profiles",
    "real_teams",
    "players",
    "leagues",
    "leagues_members",
    "drafts",
    "draft_picks",
    "rosters",
    "roster_snapshots",
    "matchups",
    "player_weekly",
    "weeks",
    "invites",
    "trades",
  ],
};

mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, "meta.json"), JSON.stringify(meta, null, 2) + "\n");
writeTable("profiles", profiles);
writeTable("real_teams", realTeams);
writeTable("players", players);
writeTable("leagues", leagues);
writeTable("leagues_members", leaguesMembers);
writeTable("drafts", drafts);
writeTable("draft_picks", draftPicks);
writeTable("rosters", rosters);
writeTable("roster_snapshots", rosterSnapshots);
writeTable("matchups", matchups);
writeTable("player_weekly", playerWeekly);
writeTable("weeks", weeks);
writeTable("invites", invites);
writeTable("trades", []);

console.log(`Wrote demo seed to ${OUT}`);
console.log(`Players: ${players.length}, featured league: ${shortCodeFeatured}, week 7`);