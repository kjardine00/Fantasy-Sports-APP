export interface MemberRow {
  league_number: number;
  abbreviation: string;
  team_icon: string;
  team_name: string;
  manager_name: string;
  status: string;
  user_id?: string; // Optional for sorting purposes
  role?: string; // Optional role (e.g., "commissioner", "member")
  draft_pick_order?: number | null; // Optional draft pick order for sorting
}
