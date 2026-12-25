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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      bookings: {
        Row: {
          accepted_at: string | null
          address: NonNullable<Json>
          created_at: string
          dest_lat: number | null
          dest_lng: number | null
          duration_id: string
          id: string
          mode: string
          participants: number
          payment_method: string | null
          payment_ref: string | null
          scheduled_date: string
          scheduled_time: string
          status: string
          total: number
          trainee_id: string
          trainer_lat: number | null
          trainer_lng: number | null
          trainer_loc_at: string | null
          trainer_loc_source: string | null
          trainer_record_id: string | null
          trainer_user_id: string | null
          updated_at: string
          workout_id: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          address: NonNullable<Json>
          created_at?: string
          dest_lat?: number | null
          dest_lng?: number | null
          duration_id: string
          id: string
          mode: string
          participants: number
          payment_method?: string | null
          payment_ref?: string | null
          scheduled_date: string
          scheduled_time: string
          status?: string
          total: number
          trainee_id: string
          trainer_lat?: number | null
          trainer_lng?: number | null
          trainer_loc_at?: string | null
          trainer_loc_source?: string | null
          trainer_record_id?: string | null
          trainer_user_id?: string | null
          updated_at?: string
          workout_id: string
        }
        Update: {
          accepted_at?: string | null
          address?: NonNullable<Json>
          created_at?: string
          dest_lat?: number | null
          dest_lng?: number | null
          duration_id?: string
          id?: string
          mode?: string
          participants?: number
          payment_method?: string | null
          payment_ref?: string | null
          scheduled_date?: string
          scheduled_time?: string
          status?: string
          total?: number
          trainee_id?: string
          trainer_lat?: number | null
          trainer_lng?: number | null
          trainer_loc_at?: string | null
          trainer_loc_source?: string | null
          trainer_record_id?: string | null
          trainer_user_id?: string | null
          updated_at?: string
          workout_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bookings_trainer_record_id_fkey"
            columns: ["trainer_record_id"]
            isOneToOne: false
            referencedRelation: "trainers"
            referencedColumns: ["id"]
          },
        ]
      }
      memberships: {
        Row: {
          amount: number
          created_at: string
          expires_at: string
          id: string
          payment_ref: string
          plan: string
          started_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          expires_at: string
          id?: string
          payment_ref: string
          plan: string
          started_at?: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          expires_at?: string
          id?: string
          payment_ref?: string
          plan?: string
          started_at?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          gender: string | null
          goal: string | null
          id: string
          name: string
          phone: string | null
          role: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          gender?: string | null
          goal?: string | null
          id: string
          name: string
          phone?: string | null
          role: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          gender?: string | null
          goal?: string | null
          id?: string
          name?: string
          phone?: string | null
          role?: string
          updated_at?: string
        }
        Relationships: []
      }
      push_devices: {
        Row: {
          booking_id: string | null
          created_at: string
          id: string
          role: string
          token: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          booking_id?: string | null
          created_at?: string
          id?: string
          role?: string
          token: string
          updated_at?: string
        }
        Update: {
          booking_id?: string | null
          created_at?: string
          id?: string
          role?: string
          token?: string
          updated_at?: string
        }
        Relationships: []
      }
      trainers: {
        Row: {
          bio: string | null
          certification: string | null
          city: string
          created_at: string
          experience: string
          fee: number
          gender: string
          id: string
          is_active: boolean
          is_available: boolean
          lat: number | null
          lng: number | null
          name: string
          phone: string | null
          photo_url: string | null
          rating: number
          teaches: string[]
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          bio?: string | null
          certification?: string | null
          city?: string
          created_at?: string
          experience?: string
          fee?: number
          gender?: string
          id?: string
          is_active?: boolean
          is_available?: boolean
          lat?: number | null
          lng?: number | null
          name: string
          phone?: string | null
          photo_url?: string | null
          rating?: number
          teaches?: string[]
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          bio?: string | null
          certification?: string | null
          city?: string
          created_at?: string
          experience?: string
          fee?: number
          gender?: string
          id?: string
          is_active?: boolean
          is_available?: boolean
          lat?: number | null
          lng?: number | null
          name?: string
          phone?: string | null
          photo_url?: string | null
          rating?: number
          teaches?: string[]
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      workout_progress: {
        Row: {
          badges: string[]
          by_hero: NonNullable<Json>
          kcal: number
          last_day: string
          minutes: number
          missions: number
          streak: number
          updated_at: string
          user_id: string
          xp: number
        }
        ComputedFields: never
        Insert: {
          badges?: string[]
          by_hero?: NonNullable<Json>
          kcal?: number
          last_day?: string
          minutes?: number
          missions?: number
          streak?: number
          updated_at?: string
          user_id: string
          xp?: number
        }
        Update: {
          badges?: string[]
          by_hero?: NonNullable<Json>
          kcal?: number
          last_day?: string
          minutes?: number
          missions?: number
          streak?: number
          updated_at?: string
          user_id?: string
          xp?: number
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
