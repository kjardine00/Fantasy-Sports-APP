export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.4"
  }
  public: {
    Tables: {
      admin_settings: {
        Row: {
          id: number
          total_weeks: number | null
        }
        Insert: {
          id?: number
          total_weeks?: number | null
        }
        Update: {
          id?: number
          total_weeks?: number | null
        }
        Relationships: []
      }
      api_matches: {
        Row: {
          match_uuid: string
          team1_id: string
          team2_id: string
          created_at: string
        }
        Insert: {
          match_uuid: string
          team1_id: string
          team2_id: string
          created_at?: string
        }
        Update: {
          match_uuid?: string
          team1_id?: string
          team2_id?: string
          created_at?: string
        }
        Relationships: []
      }
      draft_picks: {
        Row: {
          created_at: string | null
          draft_id: string
          id: string
          league_id: string
          pick_number: number
          picked_at: string | null
          player_id: string
          round: number
          user_id: string
        }
        Insert: {
          created_at?: string | null
          draft_id: string
          id?: string
          league_id: string
          pick_number: number
          picked_at?: string | null
          player_id: string
          round: number
          user_id: string
        }
        Update: {
          created_at?: string | null
          draft_id?: string
          id?: string
          league_id?: string
          pick_number?: number
          picked_at?: string | null
          player_id?: string
          round?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "draft_picks_draft_id_fkey"
            columns: ["draft_id"]
            isOneToOne: false
            referencedRelation: "drafts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "draft_picks_league_id_fkey"
            columns: ["league_id"]
            isOneToOne: false
            referencedRelation: "leagues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "draft_picks_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
        ]
      }
      draft_queues: {
        Row: {
          created_at: string | null
          draft_id: string
          id: string
          league_id: string
          player_id: string
          rank: number
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          draft_id: string
          id?: string
          league_id: string
          player_id: string
          rank: number
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          draft_id?: string
          id?: string
          league_id?: string
          player_id?: string
          rank?: number
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "draft_queues_draft_id_fkey"
            columns: ["draft_id"]
            isOneToOne: false
            referencedRelation: "drafts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "draft_queues_league_id_fkey"
            columns: ["league_id"]
            isOneToOne: false
            referencedRelation: "leagues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "draft_queues_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
        ]
      }
      drafts: {
        Row: {
          created_at: string | null
          current_pick: number | null
          current_round: number | null
          current_user_id: string | null
          draft_order_type: string | null
          ended_at: string | null
          id: string
          league_id: string
          pick_deadline: string | null
          pick_time_limit_seconds: number | null
          scheduled_start: string | null
          started_at: string | null
          status: Database["public"]["Enums"]["draft_status_enum"]
          total_rounds: number
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          current_pick?: number | null
          current_round?: number | null
          current_user_id?: string | null
          draft_order_type?: string | null
          ended_at?: string | null
          id?: string
          league_id: string
          pick_deadline?: string | null
          pick_time_limit_seconds?: number | null
          scheduled_start?: string | null
          started_at?: string | null
          status?: Database["public"]["Enums"]["draft_status_enum"]
          total_rounds: number
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          current_pick?: number | null
          current_round?: number | null
          current_user_id?: string | null
          draft_order_type?: string | null
          ended_at?: string | null
          id?: string
          league_id?: string
          pick_deadline?: string | null
          pick_time_limit_seconds?: number | null
          scheduled_start?: string | null
          started_at?: string | null
          status?: Database["public"]["Enums"]["draft_status_enum"]
          total_rounds?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "drafts_league_id_fkey"
            columns: ["league_id"]
            isOneToOne: false
            referencedRelation: "leagues"
            referencedColumns: ["id"]
          },
        ]
      }
      invites: {
        Row: {
          accepted_at: string | null
          created_at: string | null
          current_uses: number | null
          email: string
          expires_at: string | null
          id: string
          invite_type: string | null
          invited_by: string
          league_id: string
          max_uses: number | null
          status: string | null
          token: string
        }
        Insert: {
          accepted_at?: string | null
          created_at?: string | null
          current_uses?: number | null
          email: string
          expires_at?: string | null
          id?: string
          invite_type?: string | null
          invited_by: string
          league_id: string
          max_uses?: number | null
          status?: string | null
          token?: string
        }
        Update: {
          accepted_at?: string | null
          created_at?: string | null
          current_uses?: number | null
          email?: string
          expires_at?: string | null
          id?: string
          invite_type?: string | null
          invited_by?: string
          league_id?: string
          max_uses?: number | null
          status?: string | null
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "invitations_league_id_fkey"
            columns: ["league_id"]
            isOneToOne: false
            referencedRelation: "leagues"
            referencedColumns: ["id"]
          },
        ]
      }
      leagues: {
        Row: {
          created_at: string | null
          draft_status: Database["public"]["Enums"]["draft_status_enum"] | null
          id: string
          is_full: boolean | null
          is_public: boolean
          joined_members: number | null
          name: string
          number_of_teams: number
          owner_id: string
          roster_size: number
          short_code: string | null
          starting_players: number
          start_week: number | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          draft_status?: Database["public"]["Enums"]["draft_status_enum"] | null
          id?: string
          is_full?: boolean | null
          is_public?: boolean
          joined_members?: number | null
          name: string
          number_of_teams?: number
          owner_id: string
          roster_size?: number
          short_code?: string | null
          starting_players?: number
          start_week?: number | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          draft_status?: Database["public"]["Enums"]["draft_status_enum"] | null
          id?: string
          is_full?: boolean | null
          is_public?: boolean
          joined_members?: number | null
          name?: string
          number_of_teams?: number
          owner_id?: string
          roster_size?: number
          short_code?: string | null
          starting_players?: number
          start_week?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      leagues_members: {
        Row: {
          created_at: string | null
          draft_pick_order: number | null
          id: string
          league_id: string
          league_number: number | null
          manager_name: string | null
          role: string | null
          status: string | null
          team_icon: string | null
          team_name: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          draft_pick_order?: number | null
          id?: string
          league_id: string
          league_number?: number | null
          manager_name?: string | null
          role?: string | null
          status?: string | null
          team_icon?: string | null
          team_name?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          draft_pick_order?: number | null
          id?: string
          league_id?: string
          league_number?: number | null
          manager_name?: string | null
          role?: string | null
          status?: string | null
          team_icon?: string | null
          team_name?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "leagues_members_league_id_fkey"
            columns: ["league_id"]
            isOneToOne: false
            referencedRelation: "leagues"
            referencedColumns: ["id"]
          },
        ]
      }
      matchups: {
        Row: {
          created_at: string | null
          id: string
          league_id: string
          updated_at: string | null
          user1_id: string
          user1_score: number | null
          user2_id: string | null
          user2_score: number | null
          week_number: number
          winner_id: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          league_id: string
          updated_at?: string | null
          user1_id: string
          user1_score?: number | null
          user2_id?: string | null
          user2_score?: number | null
          week_number: number
          winner_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          league_id?: string
          updated_at?: string | null
          user1_id?: string
          user1_score?: number | null
          user2_id?: string | null
          user2_score?: number | null
          week_number?: number
          winner_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "matchups_league_id_fkey"
            columns: ["league_id"]
            isOneToOne: false
            referencedRelation: "leagues"
            referencedColumns: ["id"]
          },
        ]
      }
      player_weekly: {
        Row: {
          battershit: number | null
          bigplays: number | null
          bobbles: number | null
          created_at: string | null
          doubles: number | null
          earnedruns: number | null
          fielder_points: number
          gidp: number | null
          hitsallowed: number | null
          hitter_score: number
          homeruns: number | null
          id: string
          outspitched: number | null
          pitching_score: number
          player_id: string
          runs: number | null
          runsbattedin: number | null
          sacrificeflys: number | null
          singles: number | null
          steals: number | null
          strikeouts: number | null
          strikeoutspitching: number | null
          successfulbunts: number | null
          total_points: number
          triples: number | null
          updated_at: string | null
          walks: number | null
          walksallowed: number | null
          walkshit: number | null
          walljumps: number | null
          week_number: number
          wins: number | null
        }
        Insert: {
          battershit?: number | null
          bigplays?: number | null
          bobbles?: number | null
          created_at?: string | null
          doubles?: number | null
          earnedruns?: number | null
          fielder_points?: number
          gidp?: number | null
          hitsallowed?: number | null
          hitter_score?: number
          homeruns?: number | null
          id?: string
          outspitched?: number | null
          pitching_score?: number
          player_id: string
          runs?: number | null
          runsbattedin?: number | null
          sacrificeflys?: number | null
          singles?: number | null
          steals?: number | null
          strikeouts?: number | null
          strikeoutspitching?: number | null
          successfulbunts?: number | null
          total_points?: number
          triples?: number | null
          updated_at?: string | null
          walks?: number | null
          walksallowed?: number | null
          walkshit?: number | null
          walljumps?: number | null
          week_number: number
          wins?: number | null
        }
        Update: {
          battershit?: number | null
          bigplays?: number | null
          bobbles?: number | null
          created_at?: string | null
          doubles?: number | null
          earnedruns?: number | null
          fielder_points?: number
          gidp?: number | null
          hitsallowed?: number | null
          hitter_score?: number
          homeruns?: number | null
          id?: string
          outspitched?: number | null
          pitching_score?: number
          player_id?: string
          runs?: number | null
          runsbattedin?: number | null
          sacrificeflys?: number | null
          singles?: number | null
          steals?: number | null
          strikeouts?: number | null
          strikeoutspitching?: number | null
          successfulbunts?: number | null
          total_points?: number
          triples?: number | null
          updated_at?: string | null
          walks?: number | null
          walksallowed?: number | null
          walkshit?: number | null
          walljumps?: number | null
          week_number?: number
          wins?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "player_weekly_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
        ]
      }
      players: {
        Row: {
          battershit: number | null
          bigplays: number | null
          bobbles: number | null
          character_id: number | null
          doubles: number | null
          earnedruns: number | null
          gidp: number | null
          hitsallowed: number | null
          homeruns: number | null
          id: string
          inningspitched: number | null
          name: string
          nickname: string | null
          runs: number | null
          runsbattedin: number | null
          sacrificeflys: number | null
          season: number
          singles: number | null
          steals: number | null
          strikeouts: number | null
          strikeoutspitching: number | null
          successfulbunts: number | null
          team: string | null
          team_id: string | null
          triples: number | null
          updated_at: string | null
          walks: number | null
          walksallowed: number | null
          walkshit: number | null
          walljumps: number | null
          wins: number | null
        }
        Insert: {
          battershit?: number | null
          bigplays?: number | null
          bobbles?: number | null
          character_id?: number | null
          doubles?: number | null
          earnedruns?: number | null
          gidp?: number | null
          hitsallowed?: number | null
          homeruns?: number | null
          id?: string
          inningspitched?: number | null
          name: string
          nickname?: string | null
          runs?: number | null
          runsbattedin?: number | null
          sacrificeflys?: number | null
          season: number
          singles?: number | null
          steals?: number | null
          strikeouts?: number | null
          strikeoutspitching?: number | null
          successfulbunts?: number | null
          team?: string | null
          team_id?: string | null
          triples?: number | null
          updated_at?: string | null
          walks?: number | null
          walksallowed?: number | null
          walkshit?: number | null
          walljumps?: number | null
          wins?: number | null
        }
        Update: {
          battershit?: number | null
          bigplays?: number | null
          bobbles?: number | null
          character_id?: number | null
          doubles?: number | null
          earnedruns?: number | null
          gidp?: number | null
          hitsallowed?: number | null
          homeruns?: number | null
          id?: string
          inningspitched?: number | null
          name?: string
          nickname?: string | null
          runs?: number | null
          runsbattedin?: number | null
          sacrificeflys?: number | null
          season?: number
          singles?: number | null
          steals?: number | null
          strikeouts?: number | null
          strikeoutspitching?: number | null
          successfulbunts?: number | null
          team?: string | null
          team_id?: string | null
          triples?: number | null
          updated_at?: string | null
          walks?: number | null
          walksallowed?: number | null
          walkshit?: number | null
          walljumps?: number | null
          wins?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "players_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "real_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          auth_id: string
          created_at: string | null
          email: string | null
          id: string
          name: string | null
          role: string | null
          updated_at: string | null
        }
        Insert: {
          auth_id: string
          created_at?: string | null
          email?: string | null
          id?: string
          name?: string | null
          role?: string | null
          updated_at?: string | null
        }
        Update: {
          auth_id?: string
          created_at?: string | null
          email?: string | null
          id?: string
          name?: string | null
          role?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      real_teams: {
        Row: {
          api_uuid: string | null
          created_at: string | null
          id: string
          jersey: string | null
          logo: string | null
          manager: string
          name: string
          rio_username: string
          stadium: string
          twitch_link: string
          updated_at: string | null
        }
        Insert: {
          api_uuid?: string | null
          created_at?: string | null
          id?: string
          jersey?: string | null
          logo?: string | null
          manager: string
          name: string
          rio_username: string
          stadium: string
          twitch_link: string
          updated_at?: string | null
        }
        Update: {
          api_uuid?: string | null
          created_at?: string | null
          id?: string
          jersey?: string | null
          logo?: string | null
          manager?: string
          name?: string
          rio_username?: string
          stadium?: string
          twitch_link?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      roster_snapshots: {
        Row: {
          created_at: string | null
          id: string
          league_id: string
          locked: boolean | null
          locked_at: string | null
          player_id: string | null
          player_points: number | null
          slot_number: number | null
          slot_role: string | null
          user_id: string
          week_number: number
        }
        Insert: {
          created_at?: string | null
          id?: string
          league_id: string
          locked?: boolean | null
          locked_at?: string | null
          player_id?: string | null
          player_points?: number | null
          slot_number?: number | null
          slot_role?: string | null
          user_id: string
          week_number: number
        }
        Update: {
          created_at?: string | null
          id?: string
          league_id?: string
          locked?: boolean | null
          locked_at?: string | null
          player_id?: string | null
          player_points?: number | null
          slot_number?: number | null
          slot_role?: string | null
          user_id?: string
          week_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "roster_snapshots_league_id_fkey"
            columns: ["league_id"]
            isOneToOne: false
            referencedRelation: "leagues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "roster_snapshots_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
        ]
      }
      rosters: {
        Row: {
          created_at: string | null
          id: string
          league_id: string
          locked: boolean | null
          locked_at: string | null
          locked_for_week: number | null
          pick_number: number | null
          player_id: string | null
          round: number | null
          slot_number: number | null
          slot_role: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          league_id: string
          locked?: boolean | null
          locked_at?: string | null
          locked_for_week?: number | null
          pick_number?: number | null
          player_id?: string | null
          round?: number | null
          slot_number?: number | null
          slot_role?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          league_id?: string
          locked?: boolean | null
          locked_at?: string | null
          locked_for_week?: number | null
          pick_number?: number | null
          player_id?: string | null
          round?: number | null
          slot_number?: number | null
          slot_role?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "roster_slots_league_id_fkey"
            columns: ["league_id"]
            isOneToOne: false
            referencedRelation: "leagues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "roster_slots_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
        ]
      }
      trades: {
        Row: {
          completed_at: string | null
          created_at: string | null
          from_user_id: string
          id: string
          league_id: string
          from_player_id: string
          to_player_id: string
          status: string | null
          to_user_id: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string | null
          from_user_id: string
          id?: string
          league_id: string
          from_player_id: string
          to_player_id: string
          status?: string | null
          to_user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string | null
          from_user_id?: string
          id?: string
          league_id?: string
          from_player_id?: string
          to_player_id?: string
          status?: string | null
          to_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "trades_league_id_fkey"
            columns: ["league_id"]
            isOneToOne: false
            referencedRelation: "leagues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trades_player_id_fkey"
            columns: ["from_player_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
        ]
      }
      weeks: {
        Row: {
          end_at: string | null
          start_at: string | null
          status: string | null
          week_number: number
        }
        Insert: {
          end_at?: string | null
          start_at?: string | null
          status?: string | null
          week_number: number
        }
        Update: {
          end_at?: string | null
          start_at?: string | null
          status?: string | null
          week_number?: number
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      auto_pick: {
        Args: { p_caller?: string; p_draft_id: string }
        Returns: Json
      }
      convert_draft_picks_to_rosters: {
        Args: { p_draft_id: string }
        Returns: Json
      }
      delete_player_from_all_queues: {
        Args: { p_draft_id: string; p_player_id: string }
        Returns: number
      }
      generate_league_matchups: {
        Args: { league_uuid: string }
        Returns: undefined
      }
      get_user_id: { Args: never; Returns: string }
      is_commissioner: {
        Args: { p_league_id: string; p_user_id: string }
        Returns: boolean
      }
      is_league_admin: { Args: { p_league_id: string }; Returns: boolean }
      is_league_member:
        | { Args: { p_league_id: string }; Returns: boolean }
        | { Args: { p_league_id: string; p_user_id: string }; Returns: boolean }
      is_league_owner:
        | { Args: { p_league_id: string }; Returns: boolean }
        | { Args: { p_league_id: string; p_user_id: string }; Returns: boolean }
      is_public_league: { Args: { league_id_param: string }; Returns: boolean }
      is_public_league_for_invite: {
        Args: { league_id_param: string }
        Returns: boolean
      }
      remove_player_from_queues: {
        Args: { draft_uuid: string; player_uuid: string }
        Returns: {
          deleted_count: number
          users_affected: number
        }[]
      }
      snapshot_user_roster_for_week: {
        Args: {
          p_actor: string
          p_league_id: string
          p_trigger_player_id?: string
          p_user_id: string
          p_week_number: number
        }
        Returns: undefined
      }
    }
    Enums: {
      draft_status_enum: "not_started" | "in_progress" | "completed"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      draft_status_enum: ["not_started", "in_progress", "completed"],
    },
  },
} as const
