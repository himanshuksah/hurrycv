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
      account_deletion_requests: {
        Row: {
          cancelled_at: string | null
          confirmed_at: string
          created_at: string
          id: string
          owner_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cancelled_at?: string | null
          confirmed_at?: string
          created_at?: string
          id?: string
          owner_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          cancelled_at?: string | null
          confirmed_at?: string
          created_at?: string
          id?: string
          owner_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      activity_logs: {
        Row: {
          action: string
          actor_id: string
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
          metadata: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id: string
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          metadata?: NonNullable<Json>
        }
        Update: {
          action?: string
          actor_id?: string
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          metadata?: NonNullable<Json>
        }
        Relationships: []
      }
      contact_messages: {
        Row: {
          created_at: string
          handled_at: string | null
          handled_by: string | null
          id: string
          message: string
          sender_email: string
          sender_name: string
          status: string
          subject: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          handled_at?: string | null
          handled_by?: string | null
          id?: string
          message: string
          sender_email: string
          sender_name: string
          status?: string
          subject?: string
        }
        Update: {
          created_at?: string
          handled_at?: string | null
          handled_by?: string | null
          id?: string
          message?: string
          sender_email?: string
          sender_name?: string
          status?: string
          subject?: string
        }
        Relationships: []
      }
      cv_ai_suggestions: {
        Row: {
          created_at: string
          cv_id: string
          id: string
          job_description: string
          owner_id: string
          suggestions: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          cv_id: string
          id?: string
          job_description: string
          owner_id: string
          suggestions: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          created_at?: string
          cv_id?: string
          id?: string
          job_description?: string
          owner_id?: string
          suggestions?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cv_ai_suggestions_cv_id_fkey"
            columns: ["cv_id"]
            isOneToOne: false
            referencedRelation: "cvs"
            referencedColumns: ["id"]
          },
        ]
      }
      cv_download_events: {
        Row: {
          created_at: string
          cv_id: string | null
          id: string
          owner_id: string | null
          source: string
          template_slug: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          cv_id?: string | null
          id?: string
          owner_id?: string | null
          source?: string
          template_slug: string
        }
        Update: {
          created_at?: string
          cv_id?: string | null
          id?: string
          owner_id?: string | null
          source?: string
          template_slug?: string
        }
        Relationships: []
      }
      cv_exceptional_access: {
        Row: {
          administrator_id: string
          created_at: string
          cv_id: string
          expires_at: string
          id: string
          reason: string
        }
        ComputedFields: never
        Insert: {
          administrator_id: string
          created_at?: string
          cv_id: string
          expires_at: string
          id?: string
          reason: string
        }
        Update: {
          administrator_id?: string
          created_at?: string
          cv_id?: string
          expires_at?: string
          id?: string
          reason?: string
        }
        Relationships: []
      }
      cv_share_recipients: {
        Row: {
          created_at: string
          cv_id: string
          id: string
          owner_id: string
          recipient_email: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          cv_id: string
          id?: string
          owner_id: string
          recipient_email: string
        }
        Update: {
          created_at?: string
          cv_id?: string
          id?: string
          owner_id?: string
          recipient_email?: string
        }
        Relationships: [
          {
            foreignKeyName: "cv_share_recipients_cv_id_fkey"
            columns: ["cv_id"]
            isOneToOne: false
            referencedRelation: "cvs"
            referencedColumns: ["id"]
          },
        ]
      }
      cv_template_categories: {
        Row: {
          created_at: string
          description: string
          id: string
          is_active: boolean
          name: string
          slug: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          id?: string
          is_active?: boolean
          name: string
          slug: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          is_active?: boolean
          name?: string
          slug?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      cv_templates: {
        Row: {
          accent_key: string
          access_level: string
          category_id: string | null
          created_at: string
          created_by: string | null
          description: string
          id: string
          is_default: boolean
          is_featured: boolean
          is_published: boolean
          layout_key: string
          name: string
          slug: string
          thumbnail_path: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accent_key?: string
          access_level?: string
          category_id?: string | null
          created_at?: string
          created_by?: string | null
          description?: string
          id?: string
          is_default?: boolean
          is_featured?: boolean
          is_published?: boolean
          layout_key?: string
          name: string
          slug: string
          thumbnail_path?: string | null
          updated_at?: string
        }
        Update: {
          accent_key?: string
          access_level?: string
          category_id?: string | null
          created_at?: string
          created_by?: string | null
          description?: string
          id?: string
          is_default?: boolean
          is_featured?: boolean
          is_published?: boolean
          layout_key?: string
          name?: string
          slug?: string
          thumbnail_path?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cv_templates_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "cv_template_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      cvs: {
        Row: {
          archived_at: string | null
          completion: number
          created_at: string
          document: NonNullable<Json>
          id: string
          is_public: boolean
          owner_id: string
          resume_convention: string
          selected_template: string
          share_token: string
          target_country: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          completion?: number
          created_at?: string
          document?: NonNullable<Json>
          id?: string
          is_public?: boolean
          owner_id: string
          resume_convention?: string
          selected_template?: string
          share_token?: string
          target_country?: string
          title?: string
          updated_at?: string
        }
        Update: {
          archived_at?: string | null
          completion?: number
          created_at?: string
          document?: NonNullable<Json>
          id?: string
          is_public?: boolean
          owner_id?: string
          resume_convention?: string
          selected_template?: string
          share_token?: string
          target_country?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      email_settings: {
        Row: {
          enabled: boolean
          reply_to_email: string
          sender_name: string
          setting_key: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          enabled?: boolean
          reply_to_email?: string
          sender_name?: string
          setting_key: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          enabled?: boolean
          reply_to_email?: string
          sender_name?: string
          setting_key?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      faq_entries: {
        Row: {
          answer: string
          created_at: string
          id: string
          is_published: boolean
          question: string
          sort_order: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          answer: string
          created_at?: string
          id?: string
          is_published?: boolean
          question: string
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          answer?: string
          created_at?: string
          id?: string
          is_published?: boolean
          question?: string
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      plan_upgrade_requests: {
        Row: {
          created_at: string
          id: string
          owner_id: string
          requested_plan: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          owner_id: string
          requested_plan?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          owner_id?: string
          requested_plan?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          account_status: string
          avatar_path: string | null
          created_at: string
          display_name: string | null
          id: string
          last_active_at: string | null
          locale: string
          onboarding_completed: boolean
          plan_key: string
          plan_updated_at: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_status?: string
          avatar_path?: string | null
          created_at?: string
          display_name?: string | null
          id: string
          last_active_at?: string | null
          locale?: string
          onboarding_completed?: boolean
          plan_key?: string
          plan_updated_at?: string
          updated_at?: string
        }
        Update: {
          account_status?: string
          avatar_path?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          last_active_at?: string | null
          locale?: string
          onboarding_completed?: boolean
          plan_key?: string
          plan_updated_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      public_page_content: {
        Row: {
          body: string
          created_at: string
          id: string
          is_published: boolean
          page_key: string
          title: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          body?: string
          created_at?: string
          id?: string
          is_published?: boolean
          page_key: string
          title: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          is_published?: boolean
          page_key?: string
          title?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      resume_imports: {
        Row: {
          created_at: string
          cv_id: string
          file_name: string
          file_path: string
          file_size: number
          file_type: string
          id: string
          owner_id: string
          parsed_document: Json | null
          safe_error: string | null
          section_confidence: Json | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          cv_id: string
          file_name: string
          file_path: string
          file_size: number
          file_type: string
          id?: string
          owner_id: string
          parsed_document?: Json | null
          safe_error?: string | null
          section_confidence?: Json | null
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          cv_id?: string
          file_name?: string
          file_path?: string
          file_size?: number
          file_type?: string
          id?: string
          owner_id?: string
          parsed_document?: Json | null
          safe_error?: string | null
          section_confidence?: Json | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "resume_imports_cv_id_fkey"
            columns: ["cv_id"]
            isOneToOne: false
            referencedRelation: "cvs"
            referencedColumns: ["id"]
          },
        ]
      }
      site_settings: {
        Row: {
          setting_key: string
          setting_value: NonNullable<Json>
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          setting_key: string
          setting_value?: NonNullable<Json>
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          setting_key?: string
          setting_value?: NonNullable<Json>
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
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
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_current_account_active: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
    }
    Enums: {
      app_role: "user" | "admin"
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
      app_role: ["user", "admin"],
    },
  },
} as const
