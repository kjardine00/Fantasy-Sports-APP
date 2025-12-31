export interface LeagueSettings {
  numberOfTeams: number;
  rosterSize: number;
  totalStartingPlayers: number;
  allowDuplicatePicks: boolean;
  numberOfDuplicatePicks: number;
  useChemistry: boolean;
  chemistryMultiplier: number;
  useBigPlays: boolean;
  bigPlaysMultiplier: number;
}

export interface PlayerWeekly {
  id?: string;
  player_id: string;
  week_number: number;
  stats: Record<string, number>;
}