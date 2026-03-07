import { Roster } from "./index";

export interface EnrichedPlayer {
  // From players table
  id: string;
  name: string;
  nickname?: string | null;
  team_id: string;
  character_icon: string;
  
  // From real_teams
  team_name?: string;
  team_jersey_icon?: string;
  team_abbrev?: string;
  team_logo?: string;
  
  // From character-data.ts
  batting_stat_bar?: number;
  pitching_stat_bar?: number;
  fielding_stat_bar?: number;
  running_stat_bar?: number;
  character_class?: number;
  chemistry_table_id?: number;

  league_stats?: {}
}

export interface EnrichedRosterPlayer extends Roster {
  player: EnrichedPlayer | null;
}