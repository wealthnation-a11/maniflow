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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      abandoned_carts: {
        Row: {
          amount: number
          converted_order_id: string | null
          created_at: string
          currency: string
          customer_name: string
          customer_phone: string
          delivery_fee: number
          delivery_zone: string | null
          discount_amount: number
          discount_code: string | null
          id: string
          items: NonNullable<Json>
          last_seen_at: string
          order_tracking_code: string | null
          session_id: string
          status: string
          store_slug: string
          subtotal: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          converted_order_id?: string | null
          created_at?: string
          currency?: string
          customer_name: string
          customer_phone: string
          delivery_fee?: number
          delivery_zone?: string | null
          discount_amount?: number
          discount_code?: string | null
          id?: string
          items?: NonNullable<Json>
          last_seen_at?: string
          order_tracking_code?: string | null
          session_id: string
          status?: string
          store_slug: string
          subtotal?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number
          converted_order_id?: string | null
          created_at?: string
          currency?: string
          customer_name?: string
          customer_phone?: string
          delivery_fee?: number
          delivery_zone?: string | null
          discount_amount?: number
          discount_code?: string | null
          id?: string
          items?: NonNullable<Json>
          last_seen_at?: string
          order_tracking_code?: string | null
          session_id?: string
          status?: string
          store_slug?: string
          subtotal?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "abandoned_carts_converted_order_id_fkey"
            columns: ["converted_order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "abandoned_carts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      autoresponder_rules: {
        Row: {
          created_at: string
          hits: number
          id: string
          is_active: boolean
          keywords: string[]
          match_type: string
          name: string
          platform: string
          public_reply_text: string
          response_text: string
          trigger_type: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          hits?: number
          id?: string
          is_active?: boolean
          keywords?: string[]
          match_type?: string
          name?: string
          platform?: string
          public_reply_text?: string
          response_text?: string
          trigger_type?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          hits?: number
          id?: string
          is_active?: boolean
          keywords?: string[]
          match_type?: string
          name?: string
          platform?: string
          public_reply_text?: string
          response_text?: string
          trigger_type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      bot_configs: {
        Row: {
          bot_settings: NonNullable<Json>
          created_at: string
          id: string
          negotiation_rules: NonNullable<Json>
          payment_details: NonNullable<Json>
          qa_rules: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          bot_settings?: NonNullable<Json>
          created_at?: string
          id?: string
          negotiation_rules?: NonNullable<Json>
          payment_details?: NonNullable<Json>
          qa_rules?: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          bot_settings?: NonNullable<Json>
          created_at?: string
          id?: string
          negotiation_rules?: NonNullable<Json>
          payment_details?: NonNullable<Json>
          qa_rules?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      campaigns: {
        Row: {
          audience: string | null
          created_at: string
          id: string
          message: string
          name: string
          opened: number
          platforms: string[]
          recipients: number
          replied: number
          scheduled_at: string | null
          sent_at: string | null
          status: Database["public"]["Enums"]["campaign_status"]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          audience?: string | null
          created_at?: string
          id?: string
          message?: string
          name?: string
          opened?: number
          platforms?: string[]
          recipients?: number
          replied?: number
          scheduled_at?: string | null
          sent_at?: string | null
          status?: Database["public"]["Enums"]["campaign_status"]
          updated_at?: string
          user_id: string
        }
        Update: {
          audience?: string | null
          created_at?: string
          id?: string
          message?: string
          name?: string
          opened?: number
          platforms?: string[]
          recipients?: number
          replied?: number
          scheduled_at?: string | null
          sent_at?: string | null
          status?: Database["public"]["Enums"]["campaign_status"]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      conversations: {
        Row: {
          created_at: string
          customer_name: string
          customer_phone: string | null
          customer_platform_id: string | null
          id: string
          last_message_at: string
          platform: Database["public"]["Enums"]["platform_type"]
          platform_conversation_id: string | null
          status: Database["public"]["Enums"]["conversation_status"]
          tags: string[]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_name?: string
          customer_phone?: string | null
          customer_platform_id?: string | null
          id?: string
          last_message_at?: string
          platform: Database["public"]["Enums"]["platform_type"]
          platform_conversation_id?: string | null
          status?: Database["public"]["Enums"]["conversation_status"]
          tags?: string[]
          user_id: string
        }
        Update: {
          created_at?: string
          customer_name?: string
          customer_phone?: string | null
          customer_platform_id?: string | null
          id?: string
          last_message_at?: string
          platform?: Database["public"]["Enums"]["platform_type"]
          platform_conversation_id?: string | null
          status?: Database["public"]["Enums"]["conversation_status"]
          tags?: string[]
          user_id?: string
        }
        Relationships: []
      }
      credit_transactions: {
        Row: {
          amount: number
          conversation_id: string | null
          created_at: string
          id: string
          reason: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          conversation_id?: string | null
          created_at?: string
          id?: string
          reason: string
          user_id: string
        }
        Update: {
          amount?: number
          conversation_id?: string | null
          created_at?: string
          id?: string
          reason?: string
          user_id?: string
        }
        Relationships: []
      }
      customers: {
        Row: {
          created_at: string
          email: string | null
          first_seen: string | null
          id: string
          last_order_at: string | null
          name: string
          phone: string | null
          platform: Database["public"]["Enums"]["platform_type"]
          preferences: string[]
          status: Database["public"]["Enums"]["customer_status"]
          total_orders: number
          total_spent: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          first_seen?: string | null
          id?: string
          last_order_at?: string | null
          name?: string
          phone?: string | null
          platform?: Database["public"]["Enums"]["platform_type"]
          preferences?: string[]
          status?: Database["public"]["Enums"]["customer_status"]
          total_orders?: number
          total_spent?: number
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string | null
          first_seen?: string | null
          id?: string
          last_order_at?: string | null
          name?: string
          phone?: string | null
          platform?: Database["public"]["Enums"]["platform_type"]
          preferences?: string[]
          status?: Database["public"]["Enums"]["customer_status"]
          total_orders?: number
          total_spent?: number
          user_id?: string
        }
        Relationships: []
      }
      debts: {
        Row: {
          amount: number
          amount_paid: number
          created_at: string
          customer_name: string
          customer_phone: string | null
          description: string
          id: string
          order_id: string | null
          settled: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          amount_paid?: number
          created_at?: string
          customer_name: string
          customer_phone?: string | null
          description?: string
          id?: string
          order_id?: string | null
          settled?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number
          amount_paid?: number
          created_at?: string
          customer_name?: string
          customer_phone?: string | null
          description?: string
          id?: string
          order_id?: string | null
          settled?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      discount_codes: {
        Row: {
          active: boolean
          code: string
          created_at: string
          discount_type: string
          discount_value: number
          expires_at: string | null
          id: string
          max_uses: number | null
          min_order_amount: number
          used_count: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          code: string
          created_at?: string
          discount_type?: string
          discount_value: number
          expires_at?: string | null
          id?: string
          max_uses?: number | null
          min_order_amount?: number
          used_count?: number
          user_id: string
        }
        Update: {
          active?: boolean
          code?: string
          created_at?: string
          discount_type?: string
          discount_value?: number
          expires_at?: string | null
          id?: string
          max_uses?: number | null
          min_order_amount?: number
          used_count?: number
          user_id?: string
        }
        Relationships: []
      }
      messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string
          id: string
          platform_message_id: string | null
          role: Database["public"]["Enums"]["message_role"]
        }
        ComputedFields: never
        Insert: {
          content: string
          conversation_id: string
          created_at?: string
          id?: string
          platform_message_id?: string | null
          role: Database["public"]["Enums"]["message_role"]
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          platform_message_id?: string | null
          role?: Database["public"]["Enums"]["message_role"]
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string
          created_at: string
          id: string
          metadata: NonNullable<Json>
          read: boolean
          title: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          created_at?: string
          id?: string
          metadata?: NonNullable<Json>
          read?: boolean
          title: string
          type: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          metadata?: NonNullable<Json>
          read?: boolean
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      orders: {
        Row: {
          amount: number
          created_at: string
          customer_name: string
          customer_phone: string | null
          delivery_fee: number
          delivery_zone: string | null
          discount_amount: number
          discount_code: string | null
          id: string
          inventory_applied: boolean
          items: NonNullable<Json>
          note: string
          paid_at: string | null
          payment_reference: string | null
          payment_status: Database["public"]["Enums"]["payment_status"]
          platform: Database["public"]["Enums"]["platform_type"]
          product_name: string | null
          source: string
          source_session_id: string | null
          status: Database["public"]["Enums"]["order_status"]
          store_slug: string | null
          tracking_code: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          created_at?: string
          customer_name?: string
          customer_phone?: string | null
          delivery_fee?: number
          delivery_zone?: string | null
          discount_amount?: number
          discount_code?: string | null
          id?: string
          inventory_applied?: boolean
          items?: NonNullable<Json>
          note?: string
          paid_at?: string | null
          payment_reference?: string | null
          payment_status?: Database["public"]["Enums"]["payment_status"]
          platform?: Database["public"]["Enums"]["platform_type"]
          product_name?: string | null
          source?: string
          source_session_id?: string | null
          status?: Database["public"]["Enums"]["order_status"]
          store_slug?: string | null
          tracking_code?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          customer_name?: string
          customer_phone?: string | null
          delivery_fee?: number
          delivery_zone?: string | null
          discount_amount?: number
          discount_code?: string | null
          id?: string
          inventory_applied?: boolean
          items?: NonNullable<Json>
          note?: string
          paid_at?: string | null
          payment_reference?: string | null
          payment_status?: Database["public"]["Enums"]["payment_status"]
          platform?: Database["public"]["Enums"]["platform_type"]
          product_name?: string | null
          source?: string
          source_session_id?: string | null
          status?: Database["public"]["Enums"]["order_status"]
          store_slug?: string | null
          tracking_code?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      payment_proofs: {
        Row: {
          amount_claimed: number
          created_at: string
          id: string
          image_path: string
          note: string
          order_id: string
          review_note: string
          reviewed_at: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount_claimed?: number
          created_at?: string
          id?: string
          image_path?: string
          note?: string
          order_id: string
          review_note?: string
          reviewed_at?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          amount_claimed?: number
          created_at?: string
          id?: string
          image_path?: string
          note?: string
          order_id?: string
          review_note?: string
          reviewed_at?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_proofs_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount_kobo: number
          created_at: string
          currency: string
          id: string
          plan: string
          provider: string
          raw: Json | null
          reference: string
          status: string
          updated_at: string
          user_id: string
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount_kobo: number
          created_at?: string
          currency?: string
          id?: string
          plan: string
          provider?: string
          raw?: Json | null
          reference: string
          status?: string
          updated_at?: string
          user_id: string
          verified_at?: string | null
        }
        Update: {
          amount_kobo?: number
          created_at?: string
          currency?: string
          id?: string
          plan?: string
          provider?: string
          raw?: Json | null
          reference?: string
          status?: string
          updated_at?: string
          user_id?: string
          verified_at?: string | null
        }
        Relationships: []
      }
      platform_connections: {
        Row: {
          access_token: string
          business_account_id: string | null
          connected_at: string
          id: string
          page_id: string | null
          phone_number_id: string | null
          platform: Database["public"]["Enums"]["platform_type"]
          updated_at: string
          user_id: string
          webhook_verify_token: string
        }
        ComputedFields: never
        Insert: {
          access_token: string
          business_account_id?: string | null
          connected_at?: string
          id?: string
          page_id?: string | null
          phone_number_id?: string | null
          platform: Database["public"]["Enums"]["platform_type"]
          updated_at?: string
          user_id: string
          webhook_verify_token?: string
        }
        Update: {
          access_token?: string
          business_account_id?: string | null
          connected_at?: string
          id?: string
          page_id?: string | null
          phone_number_id?: string | null
          platform?: Database["public"]["Enums"]["platform_type"]
          updated_at?: string
          user_id?: string
          webhook_verify_token?: string
        }
        Relationships: []
      }
      products: {
        Row: {
          category: string | null
          cost_price: number
          created_at: string
          description: string | null
          id: string
          image_url: string | null
          low_stock_threshold: number
          min_price: number
          name: string
          price: number
          stock: number
          tags: string[]
          track_inventory: boolean
          updated_at: string
          user_id: string
          variants: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          cost_price?: number
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          low_stock_threshold?: number
          min_price?: number
          name: string
          price?: number
          stock?: number
          tags?: string[]
          track_inventory?: boolean
          updated_at?: string
          user_id: string
          variants?: NonNullable<Json>
        }
        Update: {
          category?: string | null
          cost_price?: number
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          low_stock_threshold?: number
          min_price?: number
          name?: string
          price?: number
          stock?: number
          tags?: string[]
          track_inventory?: boolean
          updated_at?: string
          user_id?: string
          variants?: NonNullable<Json>
        }
        Relationships: []
      }
      profiles: {
        Row: {
          ai_tone: string | null
          announcement_enabled: boolean
          announcement_text: string
          business_name: string
          cost_per_ai_reply: number
          created_at: string
          credits_balance: number
          currency: string | null
          delivery_zones: NonNullable<Json>
          id: string
          logo_url: string | null
          low_credits_alert_sent_at: string | null
          payment_details: NonNullable<Json>
          payout_details: NonNullable<Json>
          payouts_enabled: boolean
          phone: string | null
          plan: string
          plan_purchased_at: string | null
          store_accent: string
          store_description: string
          store_policies: string
          store_slug: string | null
          store_theme: string
          timezone: string | null
          trial_ends_at: string | null
          trial_expired_alert_sent_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ai_tone?: string | null
          announcement_enabled?: boolean
          announcement_text?: string
          business_name?: string
          cost_per_ai_reply?: number
          created_at?: string
          credits_balance?: number
          currency?: string | null
          delivery_zones?: NonNullable<Json>
          id: string
          logo_url?: string | null
          low_credits_alert_sent_at?: string | null
          payment_details?: NonNullable<Json>
          payout_details?: NonNullable<Json>
          payouts_enabled?: boolean
          phone?: string | null
          plan?: string
          plan_purchased_at?: string | null
          store_accent?: string
          store_description?: string
          store_policies?: string
          store_slug?: string | null
          store_theme?: string
          timezone?: string | null
          trial_ends_at?: string | null
          trial_expired_alert_sent_at?: string | null
          updated_at?: string
        }
        Update: {
          ai_tone?: string | null
          announcement_enabled?: boolean
          announcement_text?: string
          business_name?: string
          cost_per_ai_reply?: number
          created_at?: string
          credits_balance?: number
          currency?: string | null
          delivery_zones?: NonNullable<Json>
          id?: string
          logo_url?: string | null
          low_credits_alert_sent_at?: string | null
          payment_details?: NonNullable<Json>
          payout_details?: NonNullable<Json>
          payouts_enabled?: boolean
          phone?: string | null
          plan?: string
          plan_purchased_at?: string | null
          store_accent?: string
          store_description?: string
          store_policies?: string
          store_slug?: string | null
          store_theme?: string
          timezone?: string | null
          trial_ends_at?: string | null
          trial_expired_alert_sent_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      store_events: {
        Row: {
          created_at: string
          event_type: string
          id: string
          metadata: NonNullable<Json>
          product_id: string | null
          session_id: string | null
          store_slug: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_type: string
          id?: string
          metadata?: NonNullable<Json>
          product_id?: string | null
          session_id?: string | null
          store_slug: string
          user_id: string
        }
        Update: {
          created_at?: string
          event_type?: string
          id?: string
          metadata?: NonNullable<Json>
          product_id?: string | null
          session_id?: string | null
          store_slug?: string
          user_id?: string
        }
        Relationships: []
      }
      store_reviews: {
        Row: {
          approved: boolean
          comment: string
          created_at: string
          customer_name: string
          id: string
          order_id: string
          photo_path: string | null
          rating: number
          store_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approved?: boolean
          comment?: string
          created_at?: string
          customer_name: string
          id?: string
          order_id: string
          photo_path?: string | null
          rating: number
          store_id: string
          updated_at?: string
        }
        Update: {
          approved?: boolean
          comment?: string
          created_at?: string
          customer_name?: string
          id?: string
          order_id?: string
          photo_path?: string | null
          rating?: number
          store_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "store_reviews_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "store_reviews_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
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
          role: Database["public"]["Enums"]["app_role"]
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
      admin_adjust_credits: {
        Args: { p_amount: number; p_reason: string; p_user_id: string }
        Returns: boolean
      }
      can_use_store_theme: {
        Args: { p_plan: string; p_theme: string }
        Returns: boolean
      }
      deduct_credits: {
        Args: {
          p_amount: number
          p_conversation_id?: string
          p_reason: string
          p_user_id: string
        }
        Returns: boolean
      }
      get_order_tracking: {
        Args: { p_code: string }
        Returns: {
          account_name: string
          account_number: string
          amount: number
          bank_name: string
          business_name: string
          created_at: string
          customer_name: string
          delivery_fee: number
          delivery_zone: string
          discount_amount: number
          discount_code: string
          items: Json
          logo_url: string
          note: string
          order_id: string
          paid_at: string
          payment_status: Database["public"]["Enums"]["payment_status"]
          payouts_enabled: boolean
          product_name: string
          proof_review_note: string
          proof_status: string
          proof_submitted_at: string
          status: Database["public"]["Enums"]["order_status"]
          store_slug: string
          tracking_code: string
          whatsapp: string
        }[]
      }
      get_reply_cost: { Args: { p_plan: string }; Returns: number }
      get_store_by_slug: {
        Args: { p_slug: string }
        Returns: {
          announcement_text: string
          business_name: string
          currency: string
          delivery_zones: Json
          has_discounts: boolean
          logo_url: string
          store_accent: string
          store_description: string
          store_slug: string
          store_theme: string
          user_id: string
          whatsapp: string
        }[]
      }
      grant_plan_credits: {
        Args: { p_plan: string; p_user_id: string }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_published_store: { Args: { _user_id: string }; Returns: boolean }
      is_valid_store_theme: { Args: { p_theme: string }; Returns: boolean }
      save_abandoned_cart: {
        Args: {
          p_amount: number
          p_currency: string
          p_customer_name: string
          p_customer_phone: string
          p_delivery_fee: number
          p_delivery_zone: string
          p_discount_amount: number
          p_discount_code: string
          p_items: Json
          p_session_id: string
          p_store_slug: string
          p_subtotal: number
          p_user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
      campaign_status: "draft" | "scheduled" | "sent" | "active"
      conversation_status: "active" | "closed" | "archived"
      customer_status: "active" | "inactive" | "new"
      message_role: "customer" | "ai" | "manual"
      order_status: "pending" | "processing" | "shipped" | "delivered"
      payment_status: "pending" | "paid" | "failed"
      platform_type: "whatsapp" | "instagram" | "facebook" | "tiktok"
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
      app_role: ["admin", "moderator", "user"],
      campaign_status: ["draft", "scheduled", "sent", "active"],
      conversation_status: ["active", "closed", "archived"],
      customer_status: ["active", "inactive", "new"],
      message_role: ["customer", "ai", "manual"],
      order_status: ["pending", "processing", "shipped", "delivered"],
      payment_status: ["pending", "paid", "failed"],
      platform_type: ["whatsapp", "instagram", "facebook", "tiktok"],
    },
  },
} as const
