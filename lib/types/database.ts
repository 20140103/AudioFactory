/**
 * Database Type Definitions
 * Generated types for Supabase database tables
 * 
 * Note: These types should match the database schema defined in migrations.
 * For production, consider using Supabase CLI to generate types:
 * `supabase gen types typescript --local > lib/types/database.ts`
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      user_profiles: {
        Row: {
          id: string
          user_id: string
          quota_limit: number
          quota_used: number
          preferences: Json
          onboarding_completed: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          quota_limit?: number
          quota_used?: number
          preferences?: Json
          onboarding_completed?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          quota_limit?: number
          quota_used?: number
          preferences?: Json
          onboarding_completed?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      audio_files: {
        Row: {
          id: string
          user_id: string | null
          title: string
          source_text: string
          language_code: string
          voice_id: string
          voice_name: string | null
          style: string | null
          speed: number
          storage_path: string
          file_size: number | null
          duration: number | null
          format: string
          group_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          title: string
          source_text: string
          language_code: string
          voice_id: string
          voice_name?: string | null
          style?: string | null
          speed?: number
          storage_path: string
          file_size?: number | null
          duration?: number | null
          format?: string
          group_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string | null
          title?: string
          source_text?: string
          language_code?: string
          voice_id?: string
          voice_name?: string | null
          style?: string | null
          speed?: number
          storage_path?: string
          file_size?: number | null
          duration?: number | null
          format?: string
          group_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      user_groups: {
        Row: {
          id: string
          user_id: string
          name: string
          description: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          description?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          description?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      templates: {
        Row: {
          id: string
          user_id: string
          name: string
          description: string | null
          language_code: string
          voice_id: string
          style: string | null
          speed: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          description?: string | null
          language_code: string
          voice_id: string
          style?: string | null
          speed?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          description?: string | null
          language_code?: string
          voice_id?: string
          style?: string | null
          speed?: number
          created_at?: string
          updated_at?: string
        }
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
  }
}

// Convenience type aliases
export type UserProfile = Database['public']['Tables']['user_profiles']['Row']
export type AudioFile = Database['public']['Tables']['audio_files']['Row']
export type UserGroup = Database['public']['Tables']['user_groups']['Row']
export type Template = Database['public']['Tables']['templates']['Row']

export type UserProfileInsert = Database['public']['Tables']['user_profiles']['Insert']
export type AudioFileInsert = Database['public']['Tables']['audio_files']['Insert']
export type UserGroupInsert = Database['public']['Tables']['user_groups']['Insert']
export type TemplateInsert = Database['public']['Tables']['templates']['Insert']

export type UserProfileUpdate = Database['public']['Tables']['user_profiles']['Update']
export type AudioFileUpdate = Database['public']['Tables']['audio_files']['Update']
export type UserGroupUpdate = Database['public']['Tables']['user_groups']['Update']
export type TemplateUpdate = Database['public']['Tables']['templates']['Update']
