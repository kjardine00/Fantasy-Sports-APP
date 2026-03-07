const REAL_TEAM_ASSETS = {
  icons: {
    "Andy's Fandys": "/assets/RealTeams/Icon/Andy's Fandys-icon.png",
    "CJYA Monkeys": "/assets/RealTeams/Icon/CJYA monkeys-icon.png",
    "DGR Dingers": "/assets/RealTeams/Icon/DGR Dingers-icon.png",
    "Golf Rules": "/assets/RealTeams/Icon/Golf Rules-icon.png",
    "Lightorious Swingers": "/assets/RealTeams/Icon/Lightorious Swingers-icon.png",
    "Moarf23 Lobsters": "/assets/RealTeams/Icon/Moarf23 Lobsters-icon.png",
    "Oogy Gooners": "/assets/RealTeams/Icon/Oogy Gooners-icon.png",
    "Phillie Cheesesteaks": "/assets/RealTeams/Icon/Phillie Cheesesteaks-icon.png",
    "Virgins": "/assets/RealTeams/Icon/Virgins-icon.png",
    "Vswed Bombers": "/assets/RealTeams/Icon/Vswed Bombers-icon.png",
    "Wet Blankets": "/assets/RealTeams/Icon/Wet Blankets-icon.png",
    "Wishlist Curiousity BC": "/assets/RealTeams/Icon/Wishlist Curiousity-icon.png",
    "Aglets": "/assets/RealTeams/Icon/Aglets-icon.png",
    "Wishlist Bobo's Big Tower BC": "/assets/RealTeams/Icon/Wishlist Bobo's Big Towericon.png",
    "Domolition Crew" : "/assets/RealTeams/Icon/Domolition Crew-icon.png",
  },
  jerseys: {
    "Andy's Fandys": "/assets/RealTeams/Jersey/Andy's Fandys-jersey.webp",
    "CJYA Monkeys": "/assets/RealTeams/Jersey/CJYA monkeys-jersey.webp",
    "DGR Dingers": "/assets/RealTeams/Jersey/DGR Dingers-jersey.webp",
    "Golf Rules": "/assets/RealTeams/Jersey/Golf Rules-jersey.webp",
    "Lightorious Swingers": "/assets/RealTeams/Jersey/Lightorious Swingers-jersey.webp",
    "Moarf23 Lobsters": "/assets/RealTeams/Jersey/Moarf23 Lobsters-jersey.webp",
    "Oogy Gooners": "/assets/RealTeams/Jersey/Oogy Gooners-jersey.webp",
    "Phillie Cheesesteaks": "/assets/RealTeams/Jersey/Phillie Cheesesteaks-jersey.webp",
    "Virgins": "/assets/RealTeams/Jersey/Virgins-jersey.webp",
    "Vswed Bombers": "/assets/RealTeams/Jersey/Vswed Bombers-jersey.webp",
    "Wet Blankets": "/assets/RealTeams/Jersey/Wet Blankets-jersey.webp",
    "Wishlist Curiousity BC": "/assets/RealTeams/Jersey/Wishlist Curiousity-jersey.webp",
  },
  logos: {
    "Andy's Fandys": "/assets/RealTeams/Logo/Andy's Fandys-logo.png",
    "CJYA Monkeys": "/assets/RealTeams/Logo/CJYA monkeys-logo.png",
    "DGR Dingers": "/assets/RealTeams/Logo/DGR Dingers-logo.png",
    "Golf Rules": "/assets/RealTeams/Logo/Golf Rules-logo.png",
    "Lightorious Swingers": "/assets/RealTeams/Logo/Lightorious Swingers-logo.png",
    "Moarf23 Lobsters": "/assets/RealTeams/Logo/Moarf23 Lobsters-logo.png",
    "Oogy Gooners": "/assets/RealTeams/Logo/Oogy Gooners-logo.png",
    "Phillie Cheesesteaks": "/assets/RealTeams/Logo/Phillie Cheesesteaks-logo.png",
    "Virgins": "/assets/RealTeams/Logo/Virgins-logo.png",
    "Vswed Bombers": "/assets/RealTeams/Logo/Vswed Bombers-logo.png",
    "Wet Blankets": "/assets/RealTeams/Logo/Wet Blankets-logo.png",
    "Wishlist Curiousity BC": "/assets/RealTeams/Logo/Wishlist Curiousity-logo.png",
    "Aglets": "/assets/RealTeams/Logo/Aglets-logo.png",
    "Wishlist Bobo's Big Tower BC": "/assets/RealTeams/Logo/Wishlist Bobo's Big Tower-logo.png",
    "Domolition Crew" : "/assets/RealTeams/Logo/Domolition Crew-logo.png",
  },
  texts: {
    "CJYA Monkeys": "/assets/RealTeams/Text/CJYA monkeys-text.png",
    "DGR Dingers": "/assets/RealTeams/Text/DGR Dingers-text.png",
    "Golf Rules": "/assets/RealTeams/Text/Golf Rules-text.png",
    "Lightorious Swingers": "/assets/RealTeams/Text/Lightorious Swingers-text.png",
    "Moarf23 Lobsters": "/assets/RealTeams/Text/Moarf23 Lobsters-text.png",
    "Oogy Gooners": "/assets/RealTeams/Text/Oogy Gooners-text.png",
    "Phillie Cheesesteaks": "/assets/RealTeams/Text/Phillie Cheesesteaks-text.png",
    "Virgins": "/assets/RealTeams/Text/Virgins-text.png",
    "Vswed Bombers": "/assets/RealTeams/Text/Vswed Bombers-text.png",
    "Wet Blankets": "/assets/RealTeams/Text/Wet Blankets-text.png",
    "Wishlist Curiousity BC": "/assets/RealTeams/Text/Wishlist Curiousity-text.png",
    "Aglets": "/assets/RealTeams/Text/Aglets-text.png",
    "Wishlist Bobo's Big Tower BC": "/assets/RealTeams/Text/Wishlist Bobo's Big Tower-text.png",
    "Domolition Crew" : "/assets/RealTeams/Text/Domolition Crew-text.png",
  },
};

/** Normalize for lookup: trim and collapse multiple spaces to one. */
function normalizeKey(name: string): string {
  return name.trim().replace(/\s+/g, " ");
}

/** Find key in a name-keyed object: exact match, then normalized (trim + collapse spaces) + case-insensitive. */
function findAssetKey<T extends Record<string, string>>(obj: T, name: string): keyof T | null {
  if (!name) return null;
  if (obj[name as keyof T] !== undefined) return name as keyof T;
  const normalized = normalizeKey(name).toLowerCase();
  const keys = Object.keys(obj) as (keyof T)[];
  const match = keys.find((k) => normalizeKey(String(k)).toLowerCase() === normalized);
  return match ?? null;
}

export function getRealTeamIcon(name: string): string | null {
  const key = findAssetKey(REAL_TEAM_ASSETS.icons, name);
  return key ? REAL_TEAM_ASSETS.icons[key] : null;
}

export function getRealTeamJersey(name: string): string | null {
  const key = findAssetKey(REAL_TEAM_ASSETS.jerseys, name);
  return key ? REAL_TEAM_ASSETS.jerseys[key] : null;
}

export function getRealTeamLogo(name: string): string | null {
  const key = findAssetKey(REAL_TEAM_ASSETS.logos, name);
  return key ? REAL_TEAM_ASSETS.logos[key] : null;
}

export function getRealTeamText(name: string): string | null {
  const key = findAssetKey(REAL_TEAM_ASSETS.texts, name);
  return key ? REAL_TEAM_ASSETS.texts[key] : null;
}
