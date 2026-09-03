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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      audit_log: {
        Row: {
          action: string
          actor_id: string | null
          after: Json | null
          before: Json | null
          created_at: string
          entity_id: string | null
          entity_table: string
          id: string
          metadata: Json | null
        }
        Insert: {
          action: string
          actor_id?: string | null
          after?: Json | null
          before?: Json | null
          created_at?: string
          entity_id?: string | null
          entity_table: string
          id?: string
          metadata?: Json | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          after?: Json | null
          before?: Json | null
          created_at?: string
          entity_id?: string | null
          entity_table?: string
          id?: string
          metadata?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_log_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_posts: {
        Row: {
          author_id: string | null
          body_ar: string | null
          body_en: string
          category_ar: string | null
          category_en: string | null
          cover_alt_ar: string | null
          cover_alt_en: string | null
          cover_url: string | null
          created_at: string
          excerpt_ar: string | null
          excerpt_en: string
          featured: boolean
          id: string
          published_at: string | null
          read_time_minutes: number | null
          seo_description_ar: string | null
          seo_description_en: string | null
          seo_title_ar: string | null
          seo_title_en: string | null
          slug: string
          state: Database["public"]["Enums"]["publish_state"]
          title_ar: string | null
          title_en: string
          updated_at: string
        }
        Insert: {
          author_id?: string | null
          body_ar?: string | null
          body_en: string
          category_ar?: string | null
          category_en?: string | null
          cover_alt_ar?: string | null
          cover_alt_en?: string | null
          cover_url?: string | null
          created_at?: string
          excerpt_ar?: string | null
          excerpt_en: string
          featured?: boolean
          id?: string
          published_at?: string | null
          read_time_minutes?: number | null
          seo_description_ar?: string | null
          seo_description_en?: string | null
          seo_title_ar?: string | null
          seo_title_en?: string | null
          slug: string
          state?: Database["public"]["Enums"]["publish_state"]
          title_ar?: string | null
          title_en: string
          updated_at?: string
        }
        Update: {
          author_id?: string | null
          body_ar?: string | null
          body_en?: string
          category_ar?: string | null
          category_en?: string | null
          cover_alt_ar?: string | null
          cover_alt_en?: string | null
          cover_url?: string | null
          created_at?: string
          excerpt_ar?: string | null
          excerpt_en?: string
          featured?: boolean
          id?: string
          published_at?: string | null
          read_time_minutes?: number | null
          seo_description_ar?: string | null
          seo_description_en?: string | null
          seo_title_ar?: string | null
          seo_title_en?: string | null
          slug?: string
          state?: Database["public"]["Enums"]["publish_state"]
          title_ar?: string | null
          title_en?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "blog_posts_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      inquiries: {
        Row: {
          assigned_to: string | null
          budget_range: string | null
          company: string | null
          created_at: string
          email: string
          id: string
          ip_hash: string | null
          lead_source: string | null
          message: string
          name: string
          phone: string | null
          priority: number | null
          reference_links: string[]
          referrer: string | null
          service_id: string | null
          service_label: string | null
          status: Database["public"]["Enums"]["inquiry_status"]
          timeline: string | null
          updated_at: string
          user_agent: string | null
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
          utm_term: string | null
        }
        Insert: {
          assigned_to?: string | null
          budget_range?: string | null
          company?: string | null
          created_at?: string
          email: string
          id?: string
          ip_hash?: string | null
          lead_source?: string | null
          message: string
          name: string
          phone?: string | null
          priority?: number | null
          reference_links?: string[]
          referrer?: string | null
          service_id?: string | null
          service_label?: string | null
          status?: Database["public"]["Enums"]["inquiry_status"]
          timeline?: string | null
          updated_at?: string
          user_agent?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
        }
        Update: {
          assigned_to?: string | null
          budget_range?: string | null
          company?: string | null
          created_at?: string
          email?: string
          id?: string
          ip_hash?: string | null
          lead_source?: string | null
          message?: string
          name?: string
          phone?: string | null
          priority?: number | null
          reference_links?: string[]
          referrer?: string | null
          service_id?: string | null
          service_label?: string | null
          status?: Database["public"]["Enums"]["inquiry_status"]
          timeline?: string | null
          updated_at?: string
          user_agent?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "inquiries_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      inquiry_files: {
        Row: {
          created_at: string
          id: string
          inquiry_id: string
          mime_type: string
          original_filename: string
          scan_status: string
          size_bytes: number
          storage_path: string
        }
        Insert: {
          created_at?: string
          id?: string
          inquiry_id: string
          mime_type: string
          original_filename: string
          scan_status?: string
          size_bytes: number
          storage_path: string
        }
        Update: {
          created_at?: string
          id?: string
          inquiry_id?: string
          mime_type?: string
          original_filename?: string
          scan_status?: string
          size_bytes?: number
          storage_path?: string
        }
        Relationships: [
          {
            foreignKeyName: "inquiry_files_inquiry_id_fkey"
            columns: ["inquiry_id"]
            isOneToOne: false
            referencedRelation: "inquiries"
            referencedColumns: ["id"]
          },
        ]
      }
      inquiry_notes: {
        Row: {
          author_id: string | null
          body: string
          created_at: string
          id: string
          inquiry_id: string
        }
        Insert: {
          author_id?: string | null
          body: string
          created_at?: string
          id?: string
          inquiry_id: string
        }
        Update: {
          author_id?: string | null
          body?: string
          created_at?: string
          id?: string
          inquiry_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "inquiry_notes_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inquiry_notes_inquiry_id_fkey"
            columns: ["inquiry_id"]
            isOneToOne: false
            referencedRelation: "inquiries"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string
          full_name: string
          id: string
          is_active: boolean
          role: Database["public"]["Enums"]["user_role"]
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email: string
          full_name: string
          id: string
          is_active?: boolean
          role: Database["public"]["Enums"]["user_role"]
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          is_active?: boolean
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
        }
        Relationships: []
      }
      project_media: {
        Row: {
          alt_ar: string | null
          alt_en: string | null
          caption_ar: string | null
          caption_en: string | null
          created_at: string
          duration_seconds: number | null
          height: number | null
          id: string
          is_cover: boolean
          mime_type: string
          project_id: string
          size_bytes: number
          sort_order: number
          storage_path: string
          thumbnail_path: string | null
          type: Database["public"]["Enums"]["media_type"]
          width: number | null
        }
        Insert: {
          alt_ar?: string | null
          alt_en?: string | null
          caption_ar?: string | null
          caption_en?: string | null
          created_at?: string
          duration_seconds?: number | null
          height?: number | null
          id?: string
          is_cover?: boolean
          mime_type: string
          project_id: string
          size_bytes: number
          sort_order?: number
          storage_path: string
          thumbnail_path?: string | null
          type: Database["public"]["Enums"]["media_type"]
          width?: number | null
        }
        Update: {
          alt_ar?: string | null
          alt_en?: string | null
          caption_ar?: string | null
          caption_en?: string | null
          created_at?: string
          duration_seconds?: number | null
          height?: number | null
          id?: string
          is_cover?: boolean
          mime_type?: string
          project_id?: string
          size_bytes?: number
          sort_order?: number
          storage_path?: string
          thumbnail_path?: string | null
          type?: Database["public"]["Enums"]["media_type"]
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "project_media_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      package_projects: {
        Row: {
          package_id: string
          project_id: string
          sort_order: number
        }
        Insert: {
          package_id: string
          project_id: string
          sort_order?: number
        }
        Update: {
          package_id?: string
          project_id?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "package_projects_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "service_packages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "package_projects_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      package_services: {
        Row: {
          package_id: string
          service_id: string
          sort_order: number
        }
        Insert: {
          package_id: string
          service_id: string
          sort_order?: number
        }
        Update: {
          package_id?: string
          service_id?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "package_services_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "service_packages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "package_services_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      project_collection_items: {
        Row: {
          collection_id: string
          project_id: string
          sort_order: number
        }
        Insert: {
          collection_id: string
          project_id: string
          sort_order?: number
        }
        Update: {
          collection_id?: string
          project_id?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "project_collection_items_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "project_collections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_collection_items_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      project_collections: {
        Row: {
          approach_ar: string | null
          approach_en: string | null
          challenge_ar: string | null
          challenge_en: string | null
          client_name: string | null
          cover_alt_ar: string | null
          cover_alt_en: string | null
          cover_url: string | null
          created_at: string
          eyebrow_ar: string | null
          eyebrow_en: string | null
          featured: boolean
          id: string
          outcome_ar: string | null
          outcome_en: string | null
          published_at: string | null
          seo_description_ar: string | null
          seo_description_en: string | null
          seo_title_ar: string | null
          seo_title_en: string | null
          slug: string
          sort_order: number
          state: Database["public"]["Enums"]["publish_state"]
          summary_ar: string | null
          summary_en: string
          title_ar: string | null
          title_en: string
          updated_at: string
          year: number | null
        }
        Insert: {
          approach_ar?: string | null
          approach_en?: string | null
          challenge_ar?: string | null
          challenge_en?: string | null
          client_name?: string | null
          cover_alt_ar?: string | null
          cover_alt_en?: string | null
          cover_url?: string | null
          created_at?: string
          eyebrow_ar?: string | null
          eyebrow_en?: string | null
          featured?: boolean
          id?: string
          outcome_ar?: string | null
          outcome_en?: string | null
          published_at?: string | null
          seo_description_ar?: string | null
          seo_description_en?: string | null
          seo_title_ar?: string | null
          seo_title_en?: string | null
          slug: string
          sort_order?: number
          state?: Database["public"]["Enums"]["publish_state"]
          summary_ar?: string | null
          summary_en: string
          title_ar?: string | null
          title_en: string
          updated_at?: string
          year?: number | null
        }
        Update: {
          approach_ar?: string | null
          approach_en?: string | null
          challenge_ar?: string | null
          challenge_en?: string | null
          client_name?: string | null
          cover_alt_ar?: string | null
          cover_alt_en?: string | null
          cover_url?: string | null
          created_at?: string
          eyebrow_ar?: string | null
          eyebrow_en?: string | null
          featured?: boolean
          id?: string
          outcome_ar?: string | null
          outcome_en?: string | null
          published_at?: string | null
          seo_description_ar?: string | null
          seo_description_en?: string | null
          seo_title_ar?: string | null
          seo_title_en?: string | null
          slug?: string
          sort_order?: number
          state?: Database["public"]["Enums"]["publish_state"]
          summary_ar?: string | null
          summary_en?: string
          title_ar?: string | null
          title_en?: string
          updated_at?: string
          year?: number | null
        }
        Relationships: []
      }
      project_services: {
        Row: {
          project_id: string
          service_id: string
          sort_order: number
        }
        Insert: {
          project_id: string
          service_id: string
          sort_order?: number
        }
        Update: {
          project_id?: string
          service_id?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "project_services_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_services_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          app_store_url: string | null
          client_name: string | null
          cover_media_id: string | null
          created_at: string
          duration_ar: string | null
          duration_en: string | null
          featured: boolean
          github_url: string | null
          goal_ar: string | null
          goal_en: string | null
          id: string
          industry_ar: string | null
          industry_en: string | null
          live_url: string | null
          og_image_url: string | null
          play_store_url: string | null
          problem_ar: string | null
          problem_en: string | null
          project_kind: string | null
          published_at: string | null
          result_metrics: Json
          result_summary_ar: string | null
          result_summary_en: string | null
          role_ar: string | null
          role_en: string | null
          seo_description_ar: string | null
          seo_description_en: string | null
          seo_title_ar: string | null
          seo_title_en: string | null
          slug: string
          solution_ar: string | null
          solution_en: string | null
          sort_order: number
          state: Database["public"]["Enums"]["publish_state"]
          subtitle_ar: string | null
          subtitle_en: string | null
          tags_ar: string[]
          tags_en: string[]
          tech_stack: string[]
          theme_background: string | null
          theme_button: string | null
          theme_button_text: string | null
          theme_nav_mode: string | null
          theme_primary: string | null
          theme_secondary: string | null
          theme_text: string | null
          title_ar: string | null
          title_en: string
          type_ar: string | null
          type_en: string | null
          updated_at: string
          year: number | null
        }
        Insert: {
          app_store_url?: string | null
          client_name?: string | null
          cover_media_id?: string | null
          created_at?: string
          duration_ar?: string | null
          duration_en?: string | null
          featured?: boolean
          github_url?: string | null
          goal_ar?: string | null
          goal_en?: string | null
          id?: string
          industry_ar?: string | null
          industry_en?: string | null
          live_url?: string | null
          og_image_url?: string | null
          play_store_url?: string | null
          problem_ar?: string | null
          problem_en?: string | null
          project_kind?: string | null
          published_at?: string | null
          result_metrics?: Json
          result_summary_ar?: string | null
          result_summary_en?: string | null
          role_ar?: string | null
          role_en?: string | null
          seo_description_ar?: string | null
          seo_description_en?: string | null
          seo_title_ar?: string | null
          seo_title_en?: string | null
          slug: string
          solution_ar?: string | null
          solution_en?: string | null
          sort_order?: number
          state?: Database["public"]["Enums"]["publish_state"]
          subtitle_ar?: string | null
          subtitle_en?: string | null
          tags_ar?: string[]
          tags_en?: string[]
          tech_stack?: string[]
          theme_background?: string | null
          theme_button?: string | null
          theme_button_text?: string | null
          theme_nav_mode?: string | null
          theme_primary?: string | null
          theme_secondary?: string | null
          theme_text?: string | null
          title_ar?: string | null
          title_en: string
          type_ar?: string | null
          type_en?: string | null
          updated_at?: string
          year?: number | null
        }
        Update: {
          app_store_url?: string | null
          client_name?: string | null
          cover_media_id?: string | null
          created_at?: string
          duration_ar?: string | null
          duration_en?: string | null
          featured?: boolean
          github_url?: string | null
          goal_ar?: string | null
          goal_en?: string | null
          id?: string
          industry_ar?: string | null
          industry_en?: string | null
          live_url?: string | null
          og_image_url?: string | null
          play_store_url?: string | null
          problem_ar?: string | null
          problem_en?: string | null
          project_kind?: string | null
          published_at?: string | null
          result_metrics?: Json
          result_summary_ar?: string | null
          result_summary_en?: string | null
          role_ar?: string | null
          role_en?: string | null
          seo_description_ar?: string | null
          seo_description_en?: string | null
          seo_title_ar?: string | null
          seo_title_en?: string | null
          slug?: string
          solution_ar?: string | null
          solution_en?: string | null
          sort_order?: number
          state?: Database["public"]["Enums"]["publish_state"]
          subtitle_ar?: string | null
          subtitle_en?: string | null
          tags_ar?: string[]
          tags_en?: string[]
          tech_stack?: string[]
          theme_background?: string | null
          theme_button?: string | null
          theme_button_text?: string | null
          theme_nav_mode?: string | null
          theme_primary?: string | null
          theme_secondary?: string | null
          theme_text?: string | null
          title_ar?: string | null
          title_en?: string
          type_ar?: string | null
          type_en?: string | null
          updated_at?: string
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "projects_cover_media_fk"
            columns: ["cover_media_id"]
            isOneToOne: false
            referencedRelation: "project_media"
            referencedColumns: ["id"]
          },
        ]
      }
      service_packages: {
        Row: {
          badge_ar: string | null
          badge_en: string | null
          created_at: string
          cta_url: string
          delivery_days: number | null
          description_ar: string | null
          description_en: string
          featured: boolean
          features_ar: string[]
          features_en: string[]
          id: string
          name_ar: string | null
          name_en: string
          period_ar: string | null
          period_en: string | null
          price_label_ar: string | null
          price_label_en: string
          revisions: number | null
          slug: string
          sort_order: number
          state: Database["public"]["Enums"]["publish_state"]
          updated_at: string
        }
        Insert: {
          badge_ar?: string | null
          badge_en?: string | null
          created_at?: string
          cta_url?: string
          delivery_days?: number | null
          description_ar?: string | null
          description_en: string
          featured?: boolean
          features_ar?: string[]
          features_en?: string[]
          id?: string
          name_ar?: string | null
          name_en: string
          period_ar?: string | null
          period_en?: string | null
          price_label_ar?: string | null
          price_label_en: string
          revisions?: number | null
          slug: string
          sort_order?: number
          state?: Database["public"]["Enums"]["publish_state"]
          updated_at?: string
        }
        Update: {
          badge_ar?: string | null
          badge_en?: string | null
          created_at?: string
          cta_url?: string
          delivery_days?: number | null
          description_ar?: string | null
          description_en?: string
          featured?: boolean
          features_ar?: string[]
          features_en?: string[]
          id?: string
          name_ar?: string | null
          name_en?: string
          period_ar?: string | null
          period_en?: string | null
          price_label_ar?: string | null
          price_label_en?: string
          revisions?: number | null
          slug?: string
          sort_order?: number
          state?: Database["public"]["Enums"]["publish_state"]
          updated_at?: string
        }
        Relationships: []
      }
      services: {
        Row: {
          body_ar: string | null
          body_en: string | null
          category: Database["public"]["Enums"]["service_category"]
          created_at: string
          icon_key: string | null
          id: string
          is_featured: boolean
          parent_id: string | null
          seo_description_ar: string | null
          seo_description_en: string | null
          seo_title_ar: string | null
          seo_title_en: string | null
          slug: string
          sort_order: number
          state: Database["public"]["Enums"]["publish_state"]
          steps_ar: Json | null
          steps_en: Json | null
          summary_ar: string | null
          summary_en: string
          title_ar: string | null
          title_en: string
          updated_at: string
        }
        Insert: {
          body_ar?: string | null
          body_en?: string | null
          category: Database["public"]["Enums"]["service_category"]
          created_at?: string
          icon_key?: string | null
          id?: string
          is_featured?: boolean
          parent_id?: string | null
          seo_description_ar?: string | null
          seo_description_en?: string | null
          seo_title_ar?: string | null
          seo_title_en?: string | null
          slug: string
          sort_order?: number
          state?: Database["public"]["Enums"]["publish_state"]
          steps_ar?: Json | null
          steps_en?: Json | null
          summary_ar?: string | null
          summary_en: string
          title_ar?: string | null
          title_en: string
          updated_at?: string
        }
        Update: {
          body_ar?: string | null
          body_en?: string | null
          category?: Database["public"]["Enums"]["service_category"]
          created_at?: string
          icon_key?: string | null
          id?: string
          is_featured?: boolean
          parent_id?: string | null
          seo_description_ar?: string | null
          seo_description_en?: string | null
          seo_title_ar?: string | null
          seo_title_en?: string | null
          slug?: string
          sort_order?: number
          state?: Database["public"]["Enums"]["publish_state"]
          steps_ar?: Json | null
          steps_en?: Json | null
          summary_ar?: string | null
          summary_en?: string
          title_ar?: string | null
          title_en?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "services_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      site_settings: {
        Row: {
          description: string | null
          key: string
          updated_at: string
          updated_by: string | null
          value: Json
        }
        Insert: {
          description?: string | null
          key: string
          updated_at?: string
          updated_by?: string | null
          value: Json
        }
        Update: {
          description?: string | null
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: Json
        }
        Relationships: [
          {
            foreignKeyName: "site_settings_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      slug_redirects: {
        Row: {
          created_at: string
          entity: Database["public"]["Enums"]["redirect_entity"]
          id: string
          old_slug: string
          target_id: string
        }
        Insert: {
          created_at?: string
          entity: Database["public"]["Enums"]["redirect_entity"]
          id?: string
          old_slug: string
          target_id: string
        }
        Update: {
          created_at?: string
          entity?: Database["public"]["Enums"]["redirect_entity"]
          id?: string
          old_slug?: string
          target_id?: string
        }
        Relationships: []
      }
      testimonials: {
        Row: {
          avatar_url: string | null
          client_name: string
          client_title_ar: string | null
          client_title_en: string | null
          company_name: string | null
          created_at: string
          featured: boolean
          id: string
          logo_url: string | null
          project_id: string | null
          quote_ar: string | null
          quote_en: string
          rating: number | null
          sort_order: number
          state: Database["public"]["Enums"]["publish_state"]
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          client_name: string
          client_title_ar?: string | null
          client_title_en?: string | null
          company_name?: string | null
          created_at?: string
          featured?: boolean
          id?: string
          logo_url?: string | null
          project_id?: string | null
          quote_ar?: string | null
          quote_en: string
          rating?: number | null
          sort_order?: number
          state?: Database["public"]["Enums"]["publish_state"]
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          client_name?: string
          client_title_ar?: string | null
          client_title_en?: string | null
          company_name?: string | null
          created_at?: string
          featured?: boolean
          id?: string
          logo_url?: string | null
          project_id?: string | null
          quote_ar?: string | null
          quote_en?: string
          rating?: number | null
          sort_order?: number
          state?: Database["public"]["Enums"]["publish_state"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "testimonials_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_manage_content: { Args: never; Returns: boolean }
      can_manage_inquiries: { Args: never; Returns: boolean }
      current_user_role: {
        Args: never
        Returns: Database["public"]["Enums"]["user_role"]
      }
      has_role: {
        Args: { check_role: Database["public"]["Enums"]["user_role"] }
        Returns: boolean
      }
      is_admin: { Args: never; Returns: boolean }
      is_package_published: { Args: { p_id: string }; Returns: boolean }
      is_project_published: { Args: { p_id: string }; Returns: boolean }
      is_service_published: { Args: { s_id: string }; Returns: boolean }
      is_staff: { Args: never; Returns: boolean }
    }
    Enums: {
      inquiry_status:
        | "new"
        | "replied"
        | "qualified"
        | "in-progress"
        | "rejected"
        | "converted"
      media_type: "image" | "video" | "document"
      publish_state: "draft" | "published" | "hidden" | "archived"
      redirect_entity: "projects" | "collections" | "blog" | "packages"
      service_category:
        | "web"
        | "mobile"
        | "branding"
        | "graphic"
        | "uiux"
        | "social"
        | "strategy"
        | "ecommerce"
        | "landing_page"
        | "redesign"
        | "other"
      user_role: "admin" | "editor" | "sales" | "viewer"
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
      inquiry_status: [
        "new",
        "replied",
        "qualified",
        "in-progress",
        "rejected",
        "converted",
      ],
      media_type: ["image", "video", "document"],
      publish_state: ["draft", "published", "hidden", "archived"],
      redirect_entity: ["projects", "collections", "blog", "packages"],
      service_category: [
        "web",
        "mobile",
        "branding",
        "graphic",
        "uiux",
        "social",
        "strategy",
        "ecommerce",
        "landing_page",
        "redesign",
        "other",
      ],
      user_role: ["admin", "editor", "sales", "viewer"],
    },
  },
} as const
