export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string | null;
          display_name: string | null;
          avatar_url: string | null;
          bio: string | null;
          status: "active" | "blocked";
          level: number;
          xp: number;
          x_coins: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          username?: string | null;
          display_name?: string | null;
          avatar_url?: string | null;
          bio?: string | null;
          status?: "active" | "blocked";
          level?: number;
          xp?: number;
          x_coins?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          username?: string | null;
          display_name?: string | null;
          avatar_url?: string | null;
          bio?: string | null;
          status?: "active" | "blocked";
          level?: number;
          xp?: number;
          x_coins?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
      games: {
        Row: {
          id: string;
          name: string;
          category: string;
          record_mode: "max" | "min";
          record_unit: string;
          active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          name: string;
          category: string;
          record_mode: "max" | "min";
          record_unit: string;
          active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name?: string;
          category?: string;
          record_mode?: "max" | "min";
          record_unit?: string;
          active?: boolean;
          updated_at?: string;
        };
        Relationships: [];
      };
      matches: {
        Row: {
          id: string;
          user_id: string;
          game_id: string;
          score_value: number;
          score_unit: string;
          result: string | null;
          duration_ms: number | null;
          metadata: Json;
          validation_status: "accepted" | "suspicious" | "rejected" | "invalidated";
          security_flags: Json;
          validation_notes: string | null;
          invalidated_at: string | null;
          reviewed_by: string | null;
          reviewed_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          game_id: string;
          score_value: number;
          score_unit: string;
          result?: string | null;
          duration_ms?: number | null;
          metadata?: Json;
          validation_status?: "accepted" | "suspicious" | "rejected" | "invalidated";
          security_flags?: Json;
          validation_notes?: string | null;
          invalidated_at?: string | null;
          reviewed_by?: string | null;
          reviewed_at?: string | null;
          created_at?: string;
        };
        Update: {
          validation_status?: "accepted" | "suspicious" | "rejected" | "invalidated";
          security_flags?: Json;
          validation_notes?: string | null;
          invalidated_at?: string | null;
          reviewed_by?: string | null;
          reviewed_at?: string | null;
        };
        Relationships: [];
      };
      user_game_records: {
        Row: {
          id: string;
          user_id: string;
          game_id: string;
          best_score_value: number;
          record_unit: string;
          matches_played: number;
          wins: number;
          losses: number;
          draws: number;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          game_id: string;
          best_score_value: number;
          record_unit: string;
          matches_played?: number;
          wins?: number;
          losses?: number;
          draws?: number;
          updated_at?: string;
        };
        Update: {
          best_score_value?: number;
          record_unit?: string;
          matches_played?: number;
          wins?: number;
          losses?: number;
          draws?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
      roles: {
        Row: { id: string; name: string };
        Insert: { id?: string; name: string };
        Update: { name?: string };
        Relationships: [];
      };
      user_roles: {
        Row: { user_id: string; role_id: string };
        Insert: { user_id: string; role_id: string };
        Update: never;
        Relationships: [];
      };
      admin_audit_logs: {
        Row: {
          id: string;
          actor_id: string | null;
          action: string;
          entity_type: string;
          entity_id: string | null;
          metadata: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          actor_id?: string | null;
          action: string;
          entity_type: string;
          entity_id?: string | null;
          metadata?: Json;
          created_at?: string;
        };
        Update: never;
        Relationships: [];
      };
      achievements: {
        Row: {
          id: string;
          title: string;
          description: string;
          rarity: string;
          active: boolean;
          requirement_type: string;
          requirement_value: number;
          game_id: string | null;
          metadata: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          title: string;
          description: string;
          rarity: string;
          active?: boolean;
          requirement_type?: string;
          requirement_value?: number;
          game_id?: string | null;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          title?: string;
          description?: string;
          rarity?: string;
          active?: boolean;
          requirement_type?: string;
          requirement_value?: number;
          game_id?: string | null;
          metadata?: Json;
          updated_at?: string;
        };
        Relationships: [];
      };
      user_achievements: {
        Row: {
          user_id: string;
          achievement_id: string;
          unlocked_at: string;
        };
        Insert: {
          user_id: string;
          achievement_id: string;
          unlocked_at?: string;
        };
        Update: never;
        Relationships: [];
      };
      missions: {
        Row: {
          id: string;
          title: string;
          description: string;
          frequency: "daily" | "weekly" | "seasonal" | "fixed";
          requirement_type: string;
          target_value: number;
          reward_xp: number;
          reward_x_coins: number;
          game_id: string | null;
          active: boolean;
          starts_at: string | null;
          ends_at: string | null;
          metadata: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          title: string;
          description: string;
          frequency: "daily" | "weekly" | "seasonal" | "fixed";
          requirement_type?: string;
          target_value: number;
          reward_xp?: number;
          reward_x_coins?: number;
          game_id?: string | null;
          active?: boolean;
          starts_at?: string | null;
          ends_at?: string | null;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          title?: string;
          description?: string;
          frequency?: "daily" | "weekly" | "seasonal" | "fixed";
          requirement_type?: string;
          target_value?: number;
          reward_xp?: number;
          reward_x_coins?: number;
          game_id?: string | null;
          active?: boolean;
          starts_at?: string | null;
          ends_at?: string | null;
          metadata?: Json;
          updated_at?: string;
        };
        Relationships: [];
      };
      user_missions: {
        Row: {
          id: string;
          user_id: string;
          mission_id: string;
          progress: number;
          claimed_at: string | null;
          period_starts_at: string;
          period_ends_at: string;
          metadata: Json;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          mission_id: string;
          progress?: number;
          claimed_at?: string | null;
          period_starts_at: string;
          period_ends_at: string;
          metadata?: Json;
          updated_at?: string;
        };
        Update: {
          progress?: number;
          claimed_at?: string | null;
          metadata?: Json;
          updated_at?: string;
        };
        Relationships: [];
      };
      shop_items: {
        Row: {
          id: string;
          name: string;
          category: string;
          rarity: string;
          price: number;
          active: boolean;
          metadata: Json;
          description: string | null;
          accent: string | null;
          owned_by_default: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          name: string;
          category: string;
          rarity: string;
          price: number;
          active?: boolean;
          metadata?: Json;
          description?: string | null;
          accent?: string | null;
          owned_by_default?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name?: string;
          category?: string;
          rarity?: string;
          price?: number;
          active?: boolean;
          metadata?: Json;
          description?: string | null;
          accent?: string | null;
          owned_by_default?: boolean;
          updated_at?: string;
        };
        Relationships: [];
      };
      user_inventory: {
        Row: {
          id: string;
          user_id: string;
          shop_item_id: string;
          equipped: boolean;
          acquired_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          shop_item_id: string;
          equipped?: boolean;
          acquired_at?: string;
        };
        Update: {
          equipped?: boolean;
        };
        Relationships: [];
      };
      x_coin_transactions: {
        Row: {
          id: string;
          user_id: string;
          amount: number;
          reason: string;
          shop_item_id: string | null;
          metadata: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          amount: number;
          reason: string;
          shop_item_id?: string | null;
          metadata?: Json;
          created_at?: string;
        };
        Update: never;
        Relationships: [];
      };
      game_security_rules: {
        Row: {
          game_id: string;
          min_score_value: number;
          max_score_value: number;
          min_duration_ms: number | null;
          max_duration_ms: number | null;
          min_submission_interval_seconds: number;
          max_submissions_per_hour: number;
          max_same_score_per_hour: number;
          requires_duration: boolean;
          requires_client_context: boolean;
          min_client_events: number;
          max_score_per_second: number | null;
          active: boolean;
          metadata: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          game_id: string;
          min_score_value?: number;
          max_score_value?: number;
          min_duration_ms?: number | null;
          max_duration_ms?: number | null;
          min_submission_interval_seconds?: number;
          max_submissions_per_hour?: number;
          max_same_score_per_hour?: number;
          requires_duration?: boolean;
          requires_client_context?: boolean;
          min_client_events?: number;
          max_score_per_second?: number | null;
          active?: boolean;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          min_score_value?: number;
          max_score_value?: number;
          min_duration_ms?: number | null;
          max_duration_ms?: number | null;
          min_submission_interval_seconds?: number;
          max_submissions_per_hour?: number;
          max_same_score_per_hour?: number;
          requires_duration?: boolean;
          requires_client_context?: boolean;
          min_client_events?: number;
          max_score_per_second?: number | null;
          active?: boolean;
          metadata?: Json;
          updated_at?: string;
        };
        Relationships: [];
      };
      security_events: {
        Row: {
          id: string;
          user_id: string | null;
          match_id: string | null;
          event_type: string;
          severity: string;
          flags: Json;
          details: Json;
          reviewed_by: string | null;
          reviewed_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          match_id?: string | null;
          event_type: string;
          severity?: string;
          flags?: Json;
          details?: Json;
          reviewed_by?: string | null;
          reviewed_at?: string | null;
          created_at?: string;
        };
        Update: {
          reviewed_by?: string | null;
          reviewed_at?: string | null;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      arcadex_level_for_xp: {
        Args: {
          total_xp: number;
        };
        Returns: number;
      };
      arcadex_match_rewards: {
        Args: {
          p_result: string | null;
          p_is_new_record: boolean;
        };
        Returns: {
          xp_gained: number;
          coins_gained: number;
        }[];
      };
      ensure_current_profile: {
        Args: Record<string, never>;
        Returns: Database["public"]["Tables"]["profiles"]["Row"];
      };
      has_role: {
        Args: {
          role_name: string;
        };
        Returns: boolean;
      };
      ensure_default_inventory: {
        Args: Record<string, never>;
        Returns: Database["public"]["Tables"]["user_inventory"]["Row"][];
      };
      ensure_user_missions: {
        Args: Record<string, never>;
        Returns: UserMissionRow[];
      };
      claim_mission: {
        Args: {
          p_mission_id: string;
        };
        Returns: MissionClaimResult;
      };
      check_achievements_after_match: {
        Args: {
          p_user_id: string;
          p_game_id?: string | null;
          p_score_value?: number;
          p_result?: string | null;
          p_is_new_record?: boolean;
          p_metadata?: Json;
        };
        Returns: Json;
      };
      purchase_shop_item: {
        Args: {
          p_item_id: string;
        };
        Returns: ShopPurchaseResult;
      };
      arcadex_validate_match_submission: {
        Args: {
          p_user_id: string;
          p_game_id: string;
          p_score_value: number;
          p_score_unit: string;
          p_result?: string | null;
          p_duration_ms?: number | null;
          p_metadata?: Json;
        };
        Returns: SecurityReview;
      };
      equip_shop_item: {
        Args: {
          p_item_id: string;
        };
        Returns: ShopEquipResult;
      };
      get_game_ranking: {
        Args: {
          p_game_id: string;
          p_limit?: number;
        };
        Returns: RankingRow[];
      };
      get_admin_overview: {
        Args: Record<string, never>;
        Returns: Json;
      };
      get_current_access_context: {
        Args: Record<string, never>;
        Returns: AccessContextRow[];
      };
      get_global_ranking: {
        Args: {
          p_limit?: number;
        };
        Returns: RankingRow[];
      };
      get_period_ranking: {
        Args: {
          p_period?: string;
          p_limit?: number;
        };
        Returns: RankingRow[];
      };
      get_streak_ranking: {
        Args: {
          p_limit?: number;
        };
        Returns: RankingRow[];
      };
      get_wins_ranking: {
        Args: {
          p_limit?: number;
        };
        Returns: RankingRow[];
      };
      get_nav_context: {
        Args: Record<string, never>;
        Returns: NavContextRow[];
      };
      record_match: {
        Args: {
          p_game_id: string;
          p_score_value: number;
          p_score_unit: string;
          p_result?: string | null;
          p_duration_ms?: number | null;
          p_metadata?: Json;
          p_update_best?: boolean;
        };
        Returns: MatchRegistrationResult;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

export type RankingRow = {
  rank_position: number;
  user_id: string;
  display_name: string;
  username: string;
  level: number;
  score: number;
  wins: number;
  game_id: string | null;
  record_unit: string;
  updated_at: string;
};

export type NavContextRow = {
  user_id: string;
  display_name: string | null;
  username: string | null;
  status: string | null;
  is_admin: boolean;
};

export type AccessContextRow = {
  user_id: string;
  status: string | null;
  is_admin: boolean;
};

export type MatchRegistrationResult = {
  match: Database["public"]["Tables"]["matches"]["Row"];
  record: Database["public"]["Tables"]["user_game_records"]["Row"] | null;
  isNewRecord: boolean;
  xpGained: number;
  coinsGained: number;
  newLevel: number;
  levelUp: boolean;
  profile: Database["public"]["Tables"]["profiles"]["Row"];
  missionsProgress?: MissionProgressUpdate[];
  unlockedAchievements?: UnlockedAchievement[];
  securityReview?: SecurityReview;
  quarantined?: boolean;
  rejected?: boolean;
};

export type MissionFrequency = "daily" | "weekly" | "seasonal" | "fixed";

export type UserMissionRow = {
  user_mission_id: string;
  mission_id: string;
  title: string;
  description: string;
  frequency: MissionFrequency;
  requirement_type: string;
  target_value: number;
  progress: number;
  reward_xp: number;
  reward_x_coins: number;
  game_id: string | null;
  claimed_at: string | null;
  period_starts_at: string;
  period_ends_at: string;
  metadata: Json;
};

export type MissionProgressUpdate = {
  missionId: string;
  title: string;
  progress: number;
  target: number;
  completed: boolean;
};

export type UnlockedAchievement = {
  id: string;
  title: string;
  description: string;
  rarity: string;
  unlockedAt: string;
};

export type SecurityReview = {
  status: "accepted" | "suspicious" | "rejected" | "invalidated";
  severity: "low" | "medium" | "high" | string;
  flags: string[];
  notes?: string;
};

export type MissionClaimResult = {
  missionId: string;
  claimedAt: string;
  xpGained: number;
  coinsGained: number;
  profile: Database["public"]["Tables"]["profiles"]["Row"];
  unlockedAchievements?: UnlockedAchievement[];
};

export type ShopPurchaseResult = {
  balance: number;
  item: Database["public"]["Tables"]["shop_items"]["Row"];
  inventoryItem: Database["public"]["Tables"]["user_inventory"]["Row"];
  unlockedAchievements?: UnlockedAchievement[];
};

export type ShopEquipResult = {
  item: Database["public"]["Tables"]["shop_items"]["Row"];
  inventory: Database["public"]["Tables"]["user_inventory"]["Row"][];
};
