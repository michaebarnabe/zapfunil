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
      ai_insights: {
        Row: {
          id: string
          cliente_id: string
          resumo_markdown: string
          metricas_resumo: Json | null
          data_geracao: string
        }
        Insert: {
          id?: string
          cliente_id: string
          resumo_markdown: string
          metricas_resumo?: Json | null
          data_geracao?: string
        }
        Update: {
          id?: string
          cliente_id?: string
          resumo_markdown?: string
          metricas_resumo?: Json | null
          data_geracao?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_insights_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          }
        ]
      }
      agencias: {
        Row: {
          ativo: boolean
          cor_primaria: string | null
          data_criacao: string
          documento_responsavel: string | null
          id: string
          logo_url: string | null
          nome_fantasia: string
          plano_id: string | null
          site_url: string | null
          slug_dominio: string | null
          stripe_customer_id: string | null
          trial_expires_at: string | null
        }
        Insert: {
          ativo?: boolean
          cor_primaria?: string | null
          data_criacao?: string
          documento_responsavel?: string | null
          id?: string
          logo_url?: string | null
          nome_fantasia: string
          plano_id?: string | null
          site_url?: string | null
          slug_dominio?: string | null
          stripe_customer_id?: string | null
          trial_expires_at?: string | null
        }
        Update: {
          ativo?: boolean
          cor_primaria?: string | null
          data_criacao?: string
          documento_responsavel?: string | null
          id?: string
          logo_url?: string | null
          nome_fantasia?: string
          plano_id?: string | null
          site_url?: string | null
          slug_dominio?: string | null
          stripe_customer_id?: string | null
          trial_expires_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "agencias_plano_id_fkey"
            columns: ["plano_id"]
            isOneToOne: false
            referencedRelation: "planos"
            referencedColumns: ["id"]
          },
        ]
      }
      click_sessions: {
        Row: {
          click_token: string
          created_at: string | null
          id: string
          link_id: string | null
          metadata: Json | null
          status: string | null
          visitor_id: string | null
        }
        Insert: {
          click_token: string
          created_at?: string | null
          id?: string
          link_id?: string | null
          metadata?: Json | null
          status?: string | null
          visitor_id?: string | null
        }
        Update: {
          click_token?: string
          created_at?: string | null
          id?: string
          link_id?: string | null
          metadata?: Json | null
          status?: string | null
          visitor_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "click_sessions_link_id_fkey"
            columns: ["link_id"]
            isOneToOne: false
            referencedRelation: "links"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "click_sessions_link_id_fkey"
            columns: ["link_id"]
            isOneToOne: false
            referencedRelation: "view_estatisticas_links"
            referencedColumns: ["link_id"]
          },
          {
            foreignKeyName: "click_sessions_visitor_id_fkey"
            columns: ["visitor_id"]
            isOneToOne: false
            referencedRelation: "visitor_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      clientes: {
        Row: {
          agencia_id: string
          data_criacao: string
          email: string | null
          id: string
          nome: string
          slug_dominio: string | null
          status: string | null
        }
        Insert: {
          agencia_id: string
          data_criacao?: string
          email?: string | null
          id?: string
          nome: string
          slug_dominio?: string | null
          status?: string | null
        }
        Update: {
          agencia_id?: string
          data_criacao?: string
          email?: string | null
          id?: string
          nome?: string
          slug_dominio?: string | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "clientes_agencia_id_fkey"
            columns: ["agencia_id"]
            isOneToOne: false
            referencedRelation: "agencias"
            referencedColumns: ["id"]
          },
        ]
      }
      cliques: {
        Row: {
          cidade: string | null
          cliente_id: string | null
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
          cliente_id?: string | null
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
          cliente_id?: string | null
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
            foreignKeyName: "cliques_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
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
          agencia_id: string | null
          cf_custom_hostname_id: string | null
          cliente_id: string | null
          created_at: string
          domain: string
          id: string
          ownership_verification: string | null
          tipo: string | null
          user_id: string
          verification_token: string
          verified: boolean
        }
        Insert: {
          agencia_id?: string | null
          cf_custom_hostname_id?: string | null
          cliente_id?: string | null
          created_at?: string
          domain: string
          id?: string
          ownership_verification?: string | null
          tipo?: string | null
          user_id: string
          verification_token: string
          verified?: boolean
        }
        Update: {
          agencia_id?: string | null
          cf_custom_hostname_id?: string | null
          cliente_id?: string | null
          created_at?: string
          domain?: string
          id?: string
          ownership_verification?: string | null
          tipo?: string | null
          user_id?: string
          verification_token?: string
          verified?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "domains_agencia_id_fkey"
            columns: ["agencia_id"]
            isOneToOne: false
            referencedRelation: "agencias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "domains_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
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
          agencia_id: string | null
          ativo: boolean
          captura_leads: boolean | null
          categoria: string | null
          cliente_id: string | null
          custom_button_text: string | null
          custom_description: string | null
          custom_logo_url: string | null
          custom_theme_color: string | null
          custom_title: string | null
          data_criacao: string
          domain_id: string | null
          dominio_id: string | null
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
          usuario_id: string | null
        }
        Insert: {
          agencia_id?: string | null
          ativo?: boolean
          captura_leads?: boolean | null
          categoria?: string | null
          cliente_id?: string | null
          custom_button_text?: string | null
          custom_description?: string | null
          custom_logo_url?: string | null
          custom_theme_color?: string | null
          custom_title?: string | null
          data_criacao?: string
          domain_id?: string | null
          dominio_id?: string | null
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
          usuario_id?: string | null
        }
        Update: {
          agencia_id?: string | null
          ativo?: boolean
          captura_leads?: boolean | null
          categoria?: string | null
          cliente_id?: string | null
          custom_button_text?: string | null
          custom_description?: string | null
          custom_logo_url?: string | null
          custom_theme_color?: string | null
          custom_title?: string | null
          data_criacao?: string
          domain_id?: string | null
          dominio_id?: string | null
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
          usuario_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "links_agencia_id_fkey"
            columns: ["agencia_id"]
            isOneToOne: false
            referencedRelation: "agencias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "links_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "links_domain_id_fkey"
            columns: ["domain_id"]
            isOneToOne: false
            referencedRelation: "domains"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "links_dominio_id_fkey"
            columns: ["dominio_id"]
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
      planos: {
        Row: {
          ativo: boolean
          data_criacao: string
          id: string
          limite_clientes: number
          nome: string
        }
        Insert: {
          ativo?: boolean
          data_criacao?: string
          id?: string
          limite_clientes?: number
          nome: string
        }
        Update: {
          ativo?: boolean
          data_criacao?: string
          id?: string
          limite_clientes?: number
          nome?: string
        }
        Relationships: []
      }
      relatorios: {
        Row: {
          analise_ia: string | null
          cliente_id: string
          data_criacao: string
          id: string
          is_active: boolean
          last_updated_at: string
          senha_hash: string | null
        }
        Insert: {
          analise_ia?: string | null
          cliente_id: string
          data_criacao?: string
          id?: string
          is_active?: boolean
          last_updated_at?: string
          senha_hash?: string | null
        }
        Update: {
          analise_ia?: string | null
          cliente_id?: string
          data_criacao?: string
          id?: string
          is_active?: boolean
          last_updated_at?: string
          senha_hash?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "relatorios_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      usuarios: {
        Row: {
          agencia_id: string | null
          assinatura_data: string | null
          cancela_ao_final: boolean | null
          data_criacao: string
          dominios_extras_comprados: number | null
          email: string
          id: string
          nome: string
          plano: string
          plano_expiracao: string | null
          primeiro_login: string | null
          pro_expires_at: string | null
          reset_token: string | null
          reset_token_expires_at: string | null
          role: string | null
          senha_hash: string
          stripe_customer_id: string | null
          telefone: string | null
          trial_expires_at: string | null
        }
        Insert: {
          agencia_id?: string | null
          assinatura_data?: string | null
          cancela_ao_final?: boolean | null
          data_criacao?: string
          dominios_extras_comprados?: number | null
          email: string
          id?: string
          nome: string
          plano?: string
          plano_expiracao?: string | null
          primeiro_login?: string | null
          pro_expires_at?: string | null
          reset_token?: string | null
          reset_token_expires_at?: string | null
          role?: string | null
          senha_hash: string
          stripe_customer_id?: string | null
          telefone?: string | null
          trial_expires_at?: string | null
        }
        Update: {
          agencia_id?: string | null
          assinatura_data?: string | null
          cancela_ao_final?: boolean | null
          data_criacao?: string
          dominios_extras_comprados?: number | null
          email?: string
          id?: string
          nome?: string
          plano?: string
          plano_expiracao?: string | null
          primeiro_login?: string | null
          pro_expires_at?: string | null
          reset_token?: string | null
          reset_token_expires_at?: string | null
          role?: string | null
          senha_hash?: string
          stripe_customer_id?: string | null
          telefone?: string | null
          trial_expires_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "usuarios_agencia_id_fkey"
            columns: ["agencia_id"]
            isOneToOne: false
            referencedRelation: "agencias"
            referencedColumns: ["id"]
          },
        ]
      }
      visitor_events: {
        Row: {
          event: string
          id: string
          metadata: Json | null
          session_id: string | null
          slug: string | null
          timestamp: string | null
        }
        Insert: {
          event: string
          id?: string
          metadata?: Json | null
          session_id?: string | null
          slug?: string | null
          timestamp?: string | null
        }
        Update: {
          event?: string
          id?: string
          metadata?: Json | null
          session_id?: string | null
          slug?: string | null
          timestamp?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "visitor_events_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "visitor_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      visitor_sessions: {
        Row: {
          behavior_score: number | null
          browser: string | null
          campaign: string | null
          city: string | null
          classification: string | null
          created_at: string | null
          device: string | null
          email: string | null
          fingerprint: string | null
          first_seen_at: string | null
          id: string
          last_seen_at: string | null
          nome: string | null
          source: string | null
          state: string | null
          telefone: string | null
          visits: number | null
          whatsapp_bound: boolean | null
          whatsapp_opened: boolean | null
        }
        Insert: {
          behavior_score?: number | null
          browser?: string | null
          campaign?: string | null
          city?: string | null
          classification?: string | null
          created_at?: string | null
          device?: string | null
          email?: string | null
          fingerprint?: string | null
          first_seen_at?: string | null
          id?: string
          last_seen_at?: string | null
          nome?: string | null
          source?: string | null
          state?: string | null
          telefone?: string | null
          visits?: number | null
          whatsapp_bound?: boolean | null
          whatsapp_opened?: boolean | null
        }
        Update: {
          behavior_score?: number | null
          browser?: string | null
          campaign?: string | null
          city?: string | null
          classification?: string | null
          created_at?: string | null
          device?: string | null
          email?: string | null
          fingerprint?: string | null
          first_seen_at?: string | null
          id?: string
          last_seen_at?: string | null
          nome?: string | null
          source?: string | null
          state?: string | null
          telefone?: string | null
          visits?: number | null
          whatsapp_bound?: boolean | null
          whatsapp_opened?: boolean | null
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
      get_auth_agencia_id: { Args: never; Returns: string }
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

