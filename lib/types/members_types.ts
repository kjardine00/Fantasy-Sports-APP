export interface MemberRow {
  id?: string; // leagues_members row id (for linking to team page)
  league_number: number;
  team_icon: string;
  team_name: string;
  manager_name: string;
  status: string;
  user_id?: string; // Optional for sorting purposes
  role?: string; // Optional role (e.g., "commissioner", "member")
  draft_pick_order?: number | null; // Optional draft pick order for sorting
}
