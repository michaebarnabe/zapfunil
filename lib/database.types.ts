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
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      cliques: {
        Row: {
          cidade: string | null
          cliques_ip_count: number | null
          data_clique: string
          device_type: string | null
          estado: string | null
          id: string
          intention_score: number | null
          ip: string | null
          link_id: string
          pais: string | null
          referrer: string | null
          tempo_pagina: number | null
          user_agent: string | null
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
          utm_term: string | null
        }
        Insert: {
          cidade?: string | null
          cliques_ip_count?: number | null
          data_clique?: string
          device_type?: string | null
          estado?: string | null
          id?: string
          intention_score?: number | null
          ip?: string | null
          link_id: string
          pais?: string | null
          referrer?: string | null
          tempo_pagina?: number | null
          user_agent?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
        }
        Update: {
          cidade?: string | null
          cliques_ip_count?: number | null
          data_clique?: string
          device_type?: string | null
          estado?: string | null
          id?: string
          intention_score?: number | null
          ip?: string | null
          link_id?: string
          pais?: string | null
          referrer?: string | null
          tempo_pagina?: number | null
          user_agent?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cliques_link_id_fkey"
            columns: ["link_id"]
            isOneToOne: false
            referencedRelation: "links"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cliques_link_id_fkey"
            columns: ["link_id"]
            isOneToOne: false
            referencedRelation: "view_estatisticas_links"
            referencedColumns: ["link_id"]
          },
        ]
      }
      domains: {
        Row: {
          created_at: string
          domain: string
          id: string
          user_id: string
          verification_token: string
          verified: boolean
          cf_custom_hostname_id?: string | null
          ownership_verification?: string | null
        }
        Insert: {
          created_at?: string
          domain: string
          id?: string
          user_id: string
          verification_token: string
          verified?: boolean
          cf_custom_hostname_id?: string | null
          ownership_verification?: string | null
        }
        Update: {
          created_at?: string
          domain?: string
          id?: string
          user_id?: string
          verification_token?: string
          verified?: boolean
          cf_custom_hostname_id?: string | null
          ownership_verification?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "domains_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      dominios_sistema: {
        Row: {
          ativo: boolean
          data_criacao: string
          dominio: string
          id: string
        }
        Insert: {
          ativo?: boolean
          data_criacao?: string
          dominio: string
          id?: string
        }
        Update: {
          ativo?: boolean
          data_criacao?: string
          dominio?: string
          id?: string
        }
        Relationships: []
      }
      links: {
        Row: {
          ativo: boolean
          categoria: string | null
          data_criacao: string
          domain_id: string | null
          dominio_sistema_id: string | null
          id: string
          mensagem: string
          mensagem_contexto: boolean | null
          nome_link: string
          numero_whatsapp: string
          pixel_google_id: string | null
          pixel_meta_id: string | null
          report_token: string | null
          slug: string
          usuario_id: string
          captura_leads: boolean
        }
        Insert: {
          ativo?: boolean
          categoria?: string | null
          data_criacao?: string
          domain_id?: string | null
          dominio_sistema_id?: string | null
          id?: string
          mensagem: string
          mensagem_contexto?: boolean | null
          nome_link: string
          numero_whatsapp: string
          pixel_google_id?: string | null
          pixel_meta_id?: string | null
          report_token?: string | null
          slug: string
          usuario_id: string
          captura_leads?: boolean
        }
        Update: {
          ativo?: boolean
          categoria?: string | null
          data_criacao?: string
          domain_id?: string | null
          dominio_sistema_id?: string | null
          id?: string
          mensagem?: string
          mensagem_contexto?: boolean | null
          nome_link?: string
          numero_whatsapp?: string
          pixel_google_id?: string | null
          pixel_meta_id?: string | null
          report_token?: string | null
          slug?: string
          usuario_id?: string
          captura_leads?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "links_domain_id_fkey"
            columns: ["domain_id"]
            isOneToOne: false
            referencedRelation: "domains"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "links_dominio_sistema_id_fkey"
            columns: ["dominio_sistema_id"]
            isOneToOne: false
            referencedRelation: "dominios_sistema"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "links_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      usuarios: {
        Row: {
          assinatura_data: string | null
          cancela_ao_final: boolean | null
          data_criacao: string
          email: string
          id: string
          nome: string
          plano: string
          plano_expiracao: string | null
          pro_expires_at: string | null
          reset_token: string | null
          reset_token_expires_at: string | null
          role: string | null
          senha_hash: string
          stripe_customer_id: string | null
          telefone: string | null
          trial_expires_at: string | null
          primeiro_login: string | null
        }
        Insert: {
          assinatura_data?: string | null
          cancela_ao_final?: boolean | null
          data_criacao?: string
          email: string
          id?: string
          nome: string
          plano?: string
          plano_expiracao?: string | null
          pro_expires_at?: string | null
          reset_token?: string | null
          reset_token_expires_at?: string | null
          role?: string | null
          senha_hash: string
          stripe_customer_id?: string | null
          telefone?: string | null
          trial_expires_at?: string | null
          primeiro_login?: string | null
        }
        Update: {
          assinatura_data?: string | null
          cancela_ao_final?: boolean | null
          data_criacao?: string
          email?: string
          id?: string
          nome?: string
          plano?: string
          plano_expiracao?: string | null
          pro_expires_at?: string | null
          reset_token?: string | null
          reset_token_expires_at?: string | null
          role?: string | null
          senha_hash?: string
          stripe_customer_id?: string | null
          telefone?: string | null
          trial_expires_at?: string | null
          primeiro_login?: string | null
        }
        Relationships: []
      }
      whitelist_pro: {
        Row: {
          data_criacao: string
          email: string
          id: string
          origem: string | null
        }
        Insert: {
          data_criacao?: string
          email: string
          id?: string
          origem?: string | null
        }
        Update: {
          data_criacao?: string
          email?: string
          id?: string
          origem?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      view_estatisticas_links: {
        Row: {
          link_id: string | null
          total_cliques: number | null
          visitantes_unicos: number | null
        }
        Relationships: []
      }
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
    Enums: {},
  },
} as const
