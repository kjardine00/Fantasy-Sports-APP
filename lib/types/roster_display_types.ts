// Lightweight type for roster display (no enrichment needed)
export interface RosterDisplayPlayer {
  // From roster_snapshots
  player_id: string | null;
  slot_role: string | null;
  slot_number: number | null;
  player_points: number | null;
  
  // From players (via join)
  player_name: string | null;
  player_nickname: string | null;
  player_team: string | null;
  player_team_id: string | null;
}

export interface RosterDisplayData {
  userId: string;
  roster: RosterDisplayPlayer[];
}
