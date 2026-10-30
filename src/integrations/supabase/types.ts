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
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      admin_login_tokens: {
        Row: {
          attempts: number
          created_at: string
          expires_at: string
          id: string
          investor_id: string
          kind: string
          reset_until: string | null
          token_hash: string
          used_at: string | null
        }
        Insert: {
          attempts?: number
          created_at?: string
          expires_at: string
          id?: string
          investor_id: string
          kind?: string
          reset_until?: string | null
          token_hash: string
          used_at?: string | null
        }
        Update: {
          attempts?: number
          created_at?: string
          expires_at?: string
          id?: string
          investor_id?: string
          kind?: string
          reset_until?: string | null
          token_hash?: string
          used_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "admin_login_tokens_investor_id_fkey"
            columns: ["investor_id"]
            isOneToOne: false
            referencedRelation: "investors"
            referencedColumns: ["id"]
          },
        ]
      }
      avis: {
        Row: {
          artist_id: string
          artiste: string | null
          id: string
          investisseur: string
          investor_id: string | null
          semaine: string
          texte: string
          updated_at: string
        }
        Insert: {
          artist_id: string
          artiste?: string | null
          id?: string
          investisseur: string
          investor_id?: string | null
          semaine: string
          texte: string
          updated_at?: string
        }
        Update: {
          artist_id?: string
          artiste?: string | null
          id?: string
          investisseur?: string
          investor_id?: string | null
          semaine?: string
          texte?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "avis_investor_id_fkey"
            columns: ["investor_id"]
            isOneToOne: false
            referencedRelation: "investors"
            referencedColumns: ["id"]
          },
        ]
      }
      demo_submissions: {
        Row: {
          artist_name: string
          audience: string | null
          audio_path: string | null
          city: string | null
          country: string | null
          created_at: string
          email: string
          extra_link: string | null
          genre: string | null
          id: string
          instagram: string | null
          message: string | null
          music_link: string
          phone: string | null
          project_title: string
          real_name: string | null
          release_date: string | null
          release_status: string | null
          tiktok: string | null
        }
        Insert: {
          artist_name: string
          audience?: string | null
          audio_path?: string | null
          city?: string | null
          country?: string | null
          created_at?: string
          email: string
          extra_link?: string | null
          genre?: string | null
          id?: string
          instagram?: string | null
          message?: string | null
          music_link: string
          phone?: string | null
          project_title: string
          real_name?: string | null
          release_date?: string | null
          release_status?: string | null
          tiktok?: string | null
        }
        Update: {
          artist_name?: string
          audience?: string | null
          audio_path?: string | null
          city?: string | null
          country?: string | null
          created_at?: string
          email?: string
          extra_link?: string | null
          genre?: string | null
          id?: string
          instagram?: string | null
          message?: string | null
          music_link?: string
          phone?: string | null
          project_title?: string
          real_name?: string | null
          release_date?: string | null
          release_status?: string | null
          tiktok?: string | null
        }
        Relationships: []
      }
      duels: {
        Row: {
          created_at: string
          gagnant_id: string | null
          id: string
          investisseur: string | null
          investor_id: string
          pair_key: string
          perdant_id: string | null
          semaine: string
        }
        Insert: {
          created_at?: string
          gagnant_id?: string | null
          id?: string
          investisseur?: string | null
          investor_id: string
          pair_key: string
          perdant_id?: string | null
          semaine: string
        }
        Update: {
          created_at?: string
          gagnant_id?: string | null
          id?: string
          investisseur?: string | null
          investor_id?: string
          pair_key?: string
          perdant_id?: string | null
          semaine?: string
        }
        Relationships: []
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      investor_admins: {
        Row: {
          created_at: string
          investor_id: string
        }
        Insert: {
          created_at?: string
          investor_id: string
        }
        Update: {
          created_at?: string
          investor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "investor_admins_investor_id_fkey"
            columns: ["investor_id"]
            isOneToOne: true
            referencedRelation: "investors"
            referencedColumns: ["id"]
          },
        ]
      }
      investors: {
        Row: {
          active: boolean
          cle: string
          created_at: string
          email: string | null
          id: string
          last_seen: string | null
          nom: string
          phone: string | null
          pin_attempts: number
          pin_hash: string | null
          pin_locked_until: string | null
          visits: number
        }
        Insert: {
          active?: boolean
          cle: string
          created_at?: string
          email?: string | null
          id?: string
          last_seen?: string | null
          nom: string
          phone?: string | null
          pin_attempts?: number
          pin_hash?: string | null
          pin_locked_until?: string | null
          visits?: number
        }
        Update: {
          active?: boolean
          cle?: string
          created_at?: string
          email?: string | null
          id?: string
          last_seen?: string | null
          nom?: string
          phone?: string | null
          pin_attempts?: number
          pin_hash?: string | null
          pin_locked_until?: string | null
          visits?: number
        }
        Relationships: []
      }
      newsletter_subscribers: {
        Row: {
          created_at: string
          email: string
          id: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
        }
        Relationships: []
      }
      propositions: {
        Row: {
          artiste: string
          commentaire: string | null
          created_at: string
          id: string
          investisseur: string
          investor_id: string | null
          lien: string
        }
        Insert: {
          artiste: string
          commentaire?: string | null
          created_at?: string
          id?: string
          investisseur: string
          investor_id?: string | null
          lien: string
        }
        Update: {
          artiste?: string
          commentaire?: string | null
          created_at?: string
          id?: string
          investisseur?: string
          investor_id?: string | null
          lien?: string
        }
        Relationships: [
          {
            foreignKeyName: "propositions_investor_id_fkey"
            columns: ["investor_id"]
            isOneToOne: false
            referencedRelation: "investors"
            referencedColumns: ["id"]
          },
        ]
      }
      selection: {
        Row: {
          abonnes_instagram: string | null
          angle: string | null
          apple_music: string | null
          artiste: string | null
          auditeurs_spotify: string | null
          dernier_titre: string | null
          detecte_via: string | null
          embed_url: string | null
          faits_marquants: string | null
          genre: string | null
          id: string | null
          image: string | null
          instagram: string | null
          lien_ecoute: string | null
          photo: string | null
          rang: string | null
          row_id: number
          sbr_aide: string | null
          score: string | null
          semaine: string
          spotify: string | null
          statut: string | null
          style: string | null
          thumbnail_url: string | null
          tiktok: string | null
          type: string | null
          video: string | null
          ville: string | null
          youtube: string | null
        }
        Insert: {
          abonnes_instagram?: string | null
          angle?: string | null
          apple_music?: string | null
          artiste?: string | null
          auditeurs_spotify?: string | null
          dernier_titre?: string | null
          detecte_via?: string | null
          embed_url?: string | null
          faits_marquants?: string | null
          genre?: string | null
          id?: string | null
          image?: string | null
          instagram?: string | null
          lien_ecoute?: string | null
          photo?: string | null
          rang?: string | null
          row_id?: number
          sbr_aide?: string | null
          score?: string | null
          semaine?: string
          spotify?: string | null
          statut?: string | null
          style?: string | null
          thumbnail_url?: string | null
          tiktok?: string | null
          type?: string | null
          video?: string | null
          ville?: string | null
          youtube?: string | null
        }
        Update: {
          abonnes_instagram?: string | null
          angle?: string | null
          apple_music?: string | null
          artiste?: string | null
          auditeurs_spotify?: string | null
          dernier_titre?: string | null
          detecte_via?: string | null
          embed_url?: string | null
          faits_marquants?: string | null
          genre?: string | null
          id?: string | null
          image?: string | null
          instagram?: string | null
          lien_ecoute?: string | null
          photo?: string | null
          rang?: string | null
          row_id?: number
          sbr_aide?: string | null
          score?: string | null
          semaine?: string
          spotify?: string | null
          statut?: string | null
          style?: string | null
          thumbnail_url?: string | null
          tiktok?: string | null
          type?: string | null
          video?: string | null
          ville?: string | null
          youtube?: string | null
        }
        Relationships: []
      }
      selection_history: {
        Row: {
          archived_at: string
          artist_id: string
          artiste: string | null
          genre: string | null
          image: string | null
          photo: string | null
          rang: string | null
          semaine: string
          thumbnail_url: string | null
          type: string | null
          video: string | null
          ville: string | null
        }
        Insert: {
          archived_at?: string
          artist_id: string
          artiste?: string | null
          genre?: string | null
          image?: string | null
          photo?: string | null
          rang?: string | null
          semaine: string
          thumbnail_url?: string | null
          type?: string | null
          video?: string | null
          ville?: string | null
        }
        Update: {
          archived_at?: string
          artist_id?: string
          artiste?: string | null
          genre?: string | null
          image?: string | null
          photo?: string | null
          rang?: string | null
          semaine?: string
          thumbnail_url?: string | null
          type?: string | null
          video?: string | null
          ville?: string | null
        }
        Relationships: []
      }
      selection_meta: {
        Row: {
          derniere_maj: string | null
          id: number
          ouverte_le: string | null
          semaine: string | null
        }
        Insert: {
          derniere_maj?: string | null
          id?: number
          ouverte_le?: string | null
          semaine?: string | null
        }
        Update: {
          derniere_maj?: string | null
          id?: number
          ouverte_le?: string | null
          semaine?: string | null
        }
        Relationships: []
      }
      suivis: {
        Row: {
          artist_id: string
          artiste: string | null
          created_at: string
          id: string
          investisseur: string
          investor_id: string
          semaine: string
        }
        Insert: {
          artist_id: string
          artiste?: string | null
          created_at?: string
          id?: string
          investisseur: string
          investor_id: string
          semaine: string
        }
        Update: {
          artist_id?: string
          artiste?: string | null
          created_at?: string
          id?: string
          investisseur?: string
          investor_id?: string
          semaine?: string
        }
        Relationships: [
          {
            foreignKeyName: "suivis_investor_id_fkey"
            columns: ["investor_id"]
            isOneToOne: false
            referencedRelation: "investors"
            referencedColumns: ["id"]
          },
        ]
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      swipes: {
        Row: {
          artist_id: string
          artiste: string | null
          commentaire: string | null
          created_at: string
          direction: string
          ecoute_s: number | null
          id: string
          investisseur: string
          investor_id: string
          secondes_ecoutees: number
          semaine: string
          updated_at: string
        }
        Insert: {
          artist_id: string
          artiste?: string | null
          commentaire?: string | null
          created_at?: string
          direction: string
          ecoute_s?: number | null
          id?: string
          investisseur: string
          investor_id: string
          secondes_ecoutees?: number
          semaine: string
          updated_at?: string
        }
        Update: {
          artist_id?: string
          artiste?: string | null
          commentaire?: string | null
          created_at?: string
          direction?: string
          ecoute_s?: number | null
          id?: string
          investisseur?: string
          investor_id?: string
          secondes_ecoutees?: number
          semaine?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "swipes_investor_id_fkey"
            columns: ["investor_id"]
            isOneToOne: false
            referencedRelation: "investors"
            referencedColumns: ["id"]
          },
        ]
      }
      votes: {
        Row: {
          artist_id: string
          artiste: string | null
          id: string
          investisseur: string
          investor_id: string | null
          semaine: string
          voted_at: string
        }
        Insert: {
          artist_id: string
          artiste?: string | null
          id?: string
          investisseur: string
          investor_id?: string | null
          semaine: string
          voted_at?: string
        }
        Update: {
          artist_id?: string
          artiste?: string | null
          id?: string
          investisseur?: string
          investor_id?: string | null
          semaine?: string
          voted_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "votes_investor_id_fkey"
            columns: ["investor_id"]
            isOneToOne: false
            referencedRelation: "investors"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      delete_email: {
        Args: { message_id: number; queue_name: string }
        Returns: boolean
      }
      email_queue_dispatch: { Args: never; Returns: undefined }
      enqueue_email: {
        Args: { payload: Json; queue_name: string }
        Returns: number
      }
      move_to_dlq: {
        Args: {
          dlq_name: string
          message_id: number
          payload: Json
          source_queue: string
        }
        Returns: number
      }
      read_email_batch: {
        Args: { batch_size: number; queue_name: string; vt: number }
        Returns: {
          message: Json
          msg_id: number
          read_ct: number
        }[]
      }
      rename_investor: {
        Args: { _investor_id: string; _nom: string }
        Returns: string
      }
      replace_selection: { Args: { _rows: Json }; Returns: undefined }
      replace_weekly_vote: {
        Args: {
          _artist_id: string
          _artiste: string
          _investisseur: string
          _investor_id: string
          _semaine: string
        }
        Returns: {
          inserted: boolean
          previous_artist_id: string
        }[]
      }
      reset_investor_week: {
        Args: { _investor_id: string; _semaine: string }
        Returns: undefined
      }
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
