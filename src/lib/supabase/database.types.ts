export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      authors: {
        Row: {
          avatar_url: string | null
          bio: string | null
          book_count: number
          created_at: string
          display_order: number
          id: string
          is_featured: boolean
          name: string
          slug: string
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          book_count?: number
          created_at?: string
          display_order?: number
          id?: string
          is_featured?: boolean
          name: string
          slug: string
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          book_count?: number
          created_at?: string
          display_order?: number
          id?: string
          is_featured?: boolean
          name?: string
          slug?: string
        }
        Relationships: []
      }
      books: {
        Row: {
          author_id: string
          badge_text: string | null
          category_id: string
          compare_at_price_cents: number | null
          cover_image_url: string
          created_at: string
          description: string
          display_order: number
          id: string
          is_bestseller: boolean
          is_featured: boolean
          is_top_weekly: boolean
          price_cents: number
          published_year: number | null
          rating: number
          slug: string
          subtitle: string | null
          title: string
        }
        Insert: {
          author_id: string
          badge_text?: string | null
          category_id: string
          compare_at_price_cents?: number | null
          cover_image_url: string
          created_at?: string
          description: string
          display_order?: number
          id?: string
          is_bestseller?: boolean
          is_featured?: boolean
          is_top_weekly?: boolean
          price_cents: number
          published_year?: number | null
          rating?: number
          slug: string
          subtitle?: string | null
          title: string
        }
        Update: {
          author_id?: string
          badge_text?: string | null
          category_id?: string
          compare_at_price_cents?: number | null
          cover_image_url?: string
          created_at?: string
          description?: string
          display_order?: number
          id?: string
          is_bestseller?: boolean
          is_featured?: boolean
          is_top_weekly?: boolean
          price_cents?: number
          published_year?: number | null
          rating?: number
          slug?: string
          subtitle?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: 'books_author_id_fkey'
            columns: ['author_id']
            isOneToOne: false
            referencedRelation: 'authors'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'books_category_id_fkey'
            columns: ['category_id']
            isOneToOne: false
            referencedRelation: 'categories'
            referencedColumns: ['id']
          },
        ]
      }
      categories: {
        Row: {
          cover_image_url: string | null
          created_at: string
          description: string | null
          display_order: number
          id: string
          is_featured: boolean
          name: string
          slug: string
          tint_color: string
        }
        Insert: {
          cover_image_url?: string | null
          created_at?: string
          description?: string | null
          display_order?: number
          id?: string
          is_featured?: boolean
          name: string
          slug: string
          tint_color?: string
        }
        Update: {
          cover_image_url?: string | null
          created_at?: string
          description?: string | null
          display_order?: number
          id?: string
          is_featured?: boolean
          name?: string
          slug?: string
          tint_color?: string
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
      book_reviews: {
        Row: {
          book_id: string
          comment: string
          created_at: string
          id: string
          is_approved: boolean
          rating: number
          reviewer_email: string
          reviewer_name: string
        }
        Insert: {
          book_id: string
          comment: string
          created_at?: string
          id?: string
          is_approved?: boolean
          rating: number
          reviewer_email: string
          reviewer_name: string
        }
        Update: {
          book_id?: string
          comment?: string
          created_at?: string
          id?: string
          is_approved?: boolean
          rating?: number
          reviewer_email?: string
          reviewer_name?: string
        }
        Relationships: [
          {
            foreignKeyName: 'book_reviews_book_id_fkey'
            columns: ['book_id']
            isOneToOne: false
            referencedRelation: 'books'
            referencedColumns: ['id']
          },
        ]
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string
          first_name: string
          id: string
          last_name: string
          message: string
          subject: string
        }
        Insert: {
          created_at?: string
          email: string
          first_name: string
          id?: string
          last_name: string
          message: string
          subject: string
        }
        Update: {
          created_at?: string
          email?: string
          first_name?: string
          id?: string
          last_name?: string
          message?: string
          subject?: string
        }
        Relationships: []
      }
      blog_posts: {
        Row: {
          author_avatar_url: string | null
          author_bio: string
          author_name: string
          author_role: string
          callout_quote: string
          category: string
          closing_body: string
          closing_heading: string
          content_intro: string
          cover_image_url: string
          created_at: string
          excerpt: string
          highlights: Json
          id: string
          inset_image_url: string | null
          is_featured: boolean
          published_at: string
          read_time_minutes: number
          section_body: string
          section_heading: string
          slug: string
          title: string
        }
        Insert: {
          author_avatar_url?: string | null
          author_bio: string
          author_name: string
          author_role: string
          callout_quote: string
          category?: string
          closing_body: string
          closing_heading: string
          content_intro: string
          cover_image_url: string
          created_at?: string
          excerpt: string
          highlights?: Json
          id?: string
          inset_image_url?: string | null
          is_featured?: boolean
          published_at?: string
          read_time_minutes?: number
          section_body: string
          section_heading: string
          slug: string
          title: string
        }
        Update: {
          author_avatar_url?: string | null
          author_bio?: string
          author_name?: string
          author_role?: string
          callout_quote?: string
          category?: string
          closing_body?: string
          closing_heading?: string
          content_intro?: string
          cover_image_url?: string
          created_at?: string
          excerpt?: string
          highlights?: Json
          id?: string
          inset_image_url?: string | null
          is_featured?: boolean
          published_at?: string
          read_time_minutes?: number
          section_body?: string
          section_heading?: string
          slug?: string
          title?: string
        }
        Relationships: []
      }
      customer_profiles: {
        Row: {
          avatar_url: string | null
          bio: string
          display_name: string
          email: string
          favorite_genres: Json
          saved_address: string
          saved_city: string
          saved_country: string
          saved_postal_code: string
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          bio?: string
          display_name: string
          email?: string
          favorite_genres?: Json
          saved_address?: string
          saved_city?: string
          saved_country?: string
          saved_postal_code?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          bio?: string
          display_name?: string
          email?: string
          favorite_genres?: Json
          saved_address?: string
          saved_city?: string
          saved_country?: string
          saved_postal_code?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      coupons: {
        Row: {
          code: string
          created_at: string
          id: string
          is_active: boolean
          label: string
          type: string
          value: number
        }
        Insert: {
          code: string
          created_at?: string
          id?: string
          is_active?: boolean
          label: string
          type: string
          value?: number
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          is_active?: boolean
          label?: string
          type?: string
          value?: number
        }
        Relationships: []
      }
      saved_books: {
        Row: {
          book_id: string
          created_at: string
          id: string
          user_id: string
        }
        Insert: {
          book_id: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          book_id?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      author_follows: {
        Row: {
          author_id: string
          created_at: string
          id: string
          user_id: string
        }
        Insert: {
          author_id: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          author_id?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      orders: {
        Row: {
          cancel_reason: string | null
          coupon_code: string | null
          created_at: string
          customer_email: string
          customer_name: string
          id: string
          order_number: string
          shipping_address: string
          status: string
          total_cents: number
          updated_at: string
          user_id: string
        }
        Insert: {
          cancel_reason?: string | null
          coupon_code?: string | null
          created_at?: string
          customer_email?: string
          customer_name?: string
          id?: string
          order_number: string
          shipping_address?: string
          status?: string
          total_cents: number
          updated_at?: string
          user_id: string
        }
        Update: {
          cancel_reason?: string | null
          coupon_code?: string | null
          created_at?: string
          customer_email?: string
          customer_name?: string
          id?: string
          order_number?: string
          shipping_address?: string
          status?: string
          total_cents?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      order_items: {
        Row: {
          author_name: string
          book_id: string
          cover_image_url: string
          id: string
          order_id: string
          quantity: number
          reading_status: string
          slug: string
          title: string
          unit_price_cents: number
        }
        Insert: {
          author_name: string
          book_id: string
          cover_image_url: string
          id?: string
          order_id: string
          quantity: number
          reading_status?: string
          slug: string
          title: string
          unit_price_cents: number
        }
        Update: {
          author_name?: string
          book_id?: string
          cover_image_url?: string
          id?: string
          order_id?: string
          quantity?: number
          reading_status?: string
          slug?: string
          title?: string
          unit_price_cents?: number
        }
        Relationships: []
      }
      customer_notifications: {
        Row: {
          action_path: string | null
          body: string
          created_at: string
          id: string
          is_read: boolean
          kind: string
          title: string
          user_id: string
        }
        Insert: {
          action_path?: string | null
          body: string
          created_at?: string
          id?: string
          is_read?: boolean
          kind?: string
          title: string
          user_id: string
        }
        Update: {
          action_path?: string | null
          body?: string
          created_at?: string
          id?: string
          is_read?: boolean
          kind?: string
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      publishers: {
        Row: {
          country: string
          created_at: string
          id: string
          is_active: boolean
          name: string
          website: string
        }
        Insert: {
          country?: string
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          website?: string
        }
        Update: {
          country?: string
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          website?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          permissions: Json
          role: string
          updated_at: string
          user_id: string
        }
        Insert: {
          permissions?: Json
          role?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          permissions?: Json
          role?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount_cents: number
          coupon_code: string | null
          created_at: string
          customer_email: string
          id: string
          method: string
          order_id: string
          order_number: string
          status: string
        }
        Insert: {
          amount_cents: number
          coupon_code?: string | null
          created_at?: string
          customer_email: string
          id?: string
          method?: string
          order_id: string
          order_number: string
          status?: string
        }
        Update: {
          amount_cents?: number
          coupon_code?: string | null
          created_at?: string
          customer_email?: string
          id?: string
          method?: string
          order_id?: string
          order_number?: string
          status?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          free_shipping_threshold_cents: number
          id: number
          standard_shipping_cents: number
          store_address: string
          store_name: string
          support_email: string
          support_phone: string
          updated_at: string
        }
        Insert: {
          free_shipping_threshold_cents?: number
          id?: number
          standard_shipping_cents?: number
          store_address?: string
          store_name?: string
          support_email?: string
          support_phone?: string
          updated_at?: string
        }
        Update: {
          free_shipping_threshold_cents?: number
          id?: number
          standard_shipping_cents?: number
          store_address?: string
          store_name?: string
          support_email?: string
          support_phone?: string
          updated_at?: string
        }
        Relationships: []
      }
      homepage_content: {
        Row: {
          hero_badge: string
          hero_cta_label: string
          hero_title: string
          id: number
          newsletter_subtitle: string
          newsletter_title: string
          promo_left_title: string
          promo_right_title: string
          updated_at: string
        }
        Insert: {
          hero_badge?: string
          hero_cta_label?: string
          hero_title?: string
          id?: number
          newsletter_subtitle?: string
          newsletter_title?: string
          promo_left_title?: string
          promo_right_title?: string
          updated_at?: string
        }
        Update: {
          hero_badge?: string
          hero_cta_label?: string
          hero_title?: string
          id?: number
          newsletter_subtitle?: string
          newsletter_title?: string
          promo_left_title?: string
          promo_right_title?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}
