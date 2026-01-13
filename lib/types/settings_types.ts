export interface SettingsFormState {
    leagueName: string;
    numberOfTeams: number;
    isPublic: boolean;
    draftType: "snake" | "auction";
    scheduledStart: string;
    timePerPick: number;
    rosterSize: number;
    totalStartingPlayers: number;
    allowDuplicatePicks: boolean;
    numberOfDuplicates: number;
    useChemistry: boolean;
    chemistryMultiplier: number;
    useBigPlays: boolean;
    bigPlaysMultiplier: number;
  }

export interface CreateLeagueData {
  name: string;
  numberOfTeams: number;
  useChemistry: boolean;
  numOfDuplicatePlayers: string | number; // Can be "None" or a number string from form
  isPublic: boolean;
}