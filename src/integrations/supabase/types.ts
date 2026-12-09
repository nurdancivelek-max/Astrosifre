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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      client_invitations: {
        Row: {
          claimed_at: string | null
          claimed_by: string | null
          code_hash: string
          created_at: string
          created_by: string
          email: string
          expires_at: string
          id: string
          referrer_id: string | null
          revoked_at: string | null
        }
        ComputedFields: never
        Insert: {
          claimed_at?: string | null
          claimed_by?: string | null
          code_hash: string
          created_at?: string
          created_by: string
          email: string
          expires_at?: string
          id?: string
          referrer_id?: string | null
          revoked_at?: string | null
        }
        Update: {
          claimed_at?: string | null
          claimed_by?: string | null
          code_hash?: string
          created_at?: string
          created_by?: string
          email?: string
          expires_at?: string
          id?: string
          referrer_id?: string | null
          revoked_at?: string | null
        }
        Relationships: []
      }
      club_memberships: {
        Row: {
          approved_by: string | null
          ends_at: string | null
          plan: string | null
          requested_plan: string | null
          starts_at: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          approved_by?: string | null
          ends_at?: string | null
          plan?: string | null
          requested_plan?: string | null
          starts_at?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          approved_by?: string | null
          ends_at?: string | null
          plan?: string | null
          requested_plan?: string | null
          starts_at?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "club_memberships_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      club_messages: {
        Row: {
          body: string
          created_at: string
          id: string
          sender_id: string
          sender_kind: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          sender_id: string
          sender_kind: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          sender_id?: string
          sender_kind?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "club_messages_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      friend_invite_requests: {
        Row: {
          created_at: string
          email: string
          id: string
          invitation_id: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          invitation_id?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          invitation_id?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "friend_invite_requests_invitation_id_fkey"
            columns: ["invitation_id"]
            isOneToOne: false
            referencedRelation: "client_invitations"
            referencedColumns: ["id"]
          },
        ]
      }
      managed_clients: {
        Row: {
          created_at: string
          created_by: string
          email: string
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          email: string
          id?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          email?: string
          id?: string
        }
        Relationships: []
      }
      partner_charts: {
        Row: {
          authorization_at: string | null
          birth_data: NonNullable<Json>
          created_at: string
          id: string
          notice_version: string | null
          slot: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          authorization_at?: string | null
          birth_data: NonNullable<Json>
          created_at?: string
          id?: string
          notice_version?: string | null
          slot: number
          user_id: string
        }
        Update: {
          authorization_at?: string | null
          birth_data?: NonNullable<Json>
          created_at?: string
          id?: string
          notice_version?: string | null
          slot?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "partner_charts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      privacy_requests: {
        Row: {
          created_at: string
          details: string
          id: string
          kind: string
          response: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          details?: string
          id?: string
          kind: string
          response?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          details?: string
          id?: string
          kind?: string
          response?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          birth_data: Json | null
          created_at: string
          display_name: string
          email: string
          id: string
        }
        ComputedFields: never
        Insert: {
          birth_data?: Json | null
          created_at?: string
          display_name?: string
          email: string
          id: string
        }
        Update: {
          birth_data?: Json | null
          created_at?: string
          display_name?: string
          email?: string
          id?: string
        }
        Relationships: []
      }
      referral_codes: {
        Row: {
          code: string
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          user_id: string
        }
        Update: {
          code?: string
          created_at?: string
          user_id?: string
        }
        Relationships: []
      }
      referrals: {
        Row: {
          created_at: string
          referred_id: string
          referrer_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          referred_id: string
          referrer_id: string
        }
        Update: {
          created_at?: string
          referred_id?: string
          referrer_id?: string
        }
        Relationships: []
      }
      report_requests: {
        Row: {
          analyst_code: string
          birth_date: string
          birth_time: string
          created_at: string
          deliver_after: string
          email: string
          id: string
          latitude: number
          longitude: number
          place_name: string
          report_type: string
          status: string
          tier: string
          timezone: string
        }
        ComputedFields: never
        Insert: {
          analyst_code?: string
          birth_date: string
          birth_time: string
          created_at?: string
          deliver_after: string
          email: string
          id?: string
          latitude: number
          longitude: number
          place_name: string
          report_type: string
          status?: string
          tier?: string
          timezone: string
        }
        Update: {
          analyst_code?: string
          birth_date?: string
          birth_time?: string
          created_at?: string
          deliver_after?: string
          email?: string
          id?: string
          latitude?: number
          longitude?: number
          place_name?: string
          report_type?: string
          status?: string
          tier?: string
          timezone?: string
        }
        Relationships: []
      }
      saved_charts: {
        Row: {
          birth_date: string
          birth_time: string
          created_at: string
          id: string
          latitude: number
          longitude: number
          name: string
          place_name: string
          timezone: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          birth_date: string
          birth_time: string
          created_at?: string
          id?: string
          latitude: number
          longitude: number
          name: string
          place_name: string
          timezone: string
          user_id: string
        }
        Update: {
          birth_date?: string
          birth_time?: string
          created_at?: string
          id?: string
          latitude?: number
          longitude?: number
          name?: string
          place_name?: string
          timezone?: string
          user_id?: string
        }
        Relationships: []
      }
      soulmate_profiles: {
        Row: {
          birth_date: string
          birth_time: string | null
          created_at: string
          latitude: number
          longitude: number
          moon_sign: number
          nickname: string
          place_name: string
          rising_sign: number | null
          sun_sign: number
          timezone: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          birth_date: string
          birth_time?: string | null
          created_at?: string
          latitude: number
          longitude: number
          moon_sign: number
          nickname: string
          place_name: string
          rising_sign?: number | null
          sun_sign: number
          timezone: string
          updated_at?: string
          user_id: string
        }
        Update: {
          birth_date?: string
          birth_time?: string | null
          created_at?: string
          latitude?: number
          longitude?: number
          moon_sign?: number
          nickname?: string
          place_name?: string
          rising_sign?: number | null
          sun_sign?: number
          timezone?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      approve_vip: {
        Args: { _plan: string; _user_id: string }
        Returns: undefined
      }
      claim_client_invitation: { Args: { _code: string }; Returns: undefined }
      confirmed_account: { Args: { _user_id: string }; Returns: boolean }
      consume_client_invitation: {
        Args: { _code: string; _email: string; _user_id: string }
        Returns: undefined
      }
      decline_vip: { Args: { _user_id: string }; Returns: undefined }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_vip: { Args: { _user_id: string }; Returns: boolean }
      issue_client_invitation: {
        Args: { _email: string; _request_id?: string }
        Returns: Json
      }
      reject_friend_invitation: { Args: { _id: string }; Returns: undefined }
      request_friend_invitation: {
        Args: { _email: string }
        Returns: undefined
      }
      request_vip: { Args: { _plan: string }; Returns: undefined }
      review_privacy_request: {
        Args: { _id: string; _response?: string; _status: string }
        Returns: undefined
      }
      revoke_client_invitation: { Args: { _id: string }; Returns: undefined }
      submit_privacy_request: {
        Args: { _details?: string; _kind: string }
        Returns: undefined
      }
      validate_club_birth: { Args: { b: Json }; Returns: undefined }
    }
    Enums: {
      app_role: "admin" | "user"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      app_role: ["admin", "user"],
    },
  },
} as const
