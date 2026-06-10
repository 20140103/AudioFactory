-- AudioFactory Initial Database Schema
-- Created: 2024-12-18
-- Description: Initial database schema with user profiles, audio files, groups, and templates

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- For full-text search

-- ============================================================================
-- USER PROFILES
-- ============================================================================
-- Extended user profile information (complements Supabase Auth users table)
CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  quota_limit INTEGER DEFAULT 100000, -- Default quota: 100,000 characters
  quota_used INTEGER DEFAULT 0,
  preferences JSONB DEFAULT '{}'::jsonb,
  onboarding_completed BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for user_id lookups
CREATE INDEX IF NOT EXISTS idx_user_profiles_user_id ON user_profiles(user_id);

-- ============================================================================
-- AUDIO FILES
-- ============================================================================
-- Audio file metadata (actual files stored in Supabase Storage)
CREATE TABLE IF NOT EXISTS audio_files (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  -- For guest users, user_id will be NULL (temporary storage)
  title TEXT NOT NULL,
  source_text TEXT NOT NULL,
  language_code VARCHAR(10) NOT NULL,
  voice_id VARCHAR(100) NOT NULL,
  voice_name TEXT,
  style VARCHAR(50),
  speed DECIMAL(3,2) DEFAULT 1.0,
  storage_path TEXT NOT NULL, -- Path in Supabase Storage
  file_size BIGINT, -- File size in bytes
  duration DECIMAL(10,2), -- Duration in seconds
  format VARCHAR(10) DEFAULT 'mp3',
  group_id UUID, -- Foreign key to user_groups (nullable)
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for audio_files
CREATE INDEX IF NOT EXISTS idx_audio_files_user_id ON audio_files(user_id);
CREATE INDEX IF NOT EXISTS idx_audio_files_created_at ON audio_files(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audio_files_group_id ON audio_files(group_id);
CREATE INDEX IF NOT EXISTS idx_audio_files_language_code ON audio_files(language_code);
CREATE INDEX IF NOT EXISTS idx_audio_files_voice_id ON audio_files(voice_id);

-- Full-text search index on source_text
CREATE INDEX IF NOT EXISTS idx_audio_files_source_text_gin ON audio_files USING gin(to_tsvector('english', source_text));

-- ============================================================================
-- USER GROUPS
-- ============================================================================
-- User-created groups for organizing audio files
CREATE TABLE IF NOT EXISTS user_groups (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, name) -- Each user can have unique group names
);

-- Index for user_id lookups
CREATE INDEX IF NOT EXISTS idx_user_groups_user_id ON user_groups(user_id);

-- Add foreign key constraint for audio_files.group_id
ALTER TABLE audio_files 
  ADD CONSTRAINT fk_audio_files_group_id 
  FOREIGN KEY (group_id) 
  REFERENCES user_groups(id) 
  ON DELETE SET NULL;

-- ============================================================================
-- TEMPLATES
-- ============================================================================
-- Saved parameter templates for quick audio generation
CREATE TABLE IF NOT EXISTS templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  language_code VARCHAR(10) NOT NULL,
  voice_id VARCHAR(100) NOT NULL,
  style VARCHAR(50),
  speed DECIMAL(3,2) DEFAULT 1.0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, name) -- Each user can have unique template names
);

-- Index for user_id lookups
CREATE INDEX IF NOT EXISTS idx_templates_user_id ON templates(user_id);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE audio_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE templates ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- USER_PROFILES POLICIES
-- ============================================================================

-- Users can read their own profile
CREATE POLICY "Users can read own profile"
  ON user_profiles FOR SELECT
  USING (auth.uid() = user_id);

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
  ON user_profiles FOR UPDATE
  USING (auth.uid() = user_id);

-- System can insert profiles (via service role)
CREATE POLICY "Service role can insert profiles"
  ON user_profiles FOR INSERT
  WITH CHECK (true);

-- ============================================================================
-- AUDIO_FILES POLICIES
-- ============================================================================

-- Authenticated users can read their own audio files
CREATE POLICY "Users can read own audio files"
  ON audio_files FOR SELECT
  USING (auth.uid() = user_id);

-- Authenticated users can insert their own audio files
CREATE POLICY "Users can insert own audio files"
  ON audio_files FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Authenticated users can update their own audio files
CREATE POLICY "Users can update own audio files"
  ON audio_files FOR UPDATE
  USING (auth.uid() = user_id);

-- Authenticated users can delete their own audio files
CREATE POLICY "Users can delete own audio files"
  ON audio_files FOR DELETE
  USING (auth.uid() = user_id);

-- Anonymous users (guests) can insert temporary audio files (user_id is NULL)
-- Note: These will be cleaned up by a scheduled job or after session expiry
CREATE POLICY "Anonymous users can insert temporary audio files"
  ON audio_files FOR INSERT
  WITH CHECK (auth.uid() IS NULL AND user_id IS NULL);

-- Anonymous users can read temporary audio files (for preview/download during session)
-- This is session-based and should be handled via signed URLs in practice
CREATE POLICY "Anonymous users can read temporary audio files"
  ON audio_files FOR SELECT
  USING (auth.uid() IS NULL AND user_id IS NULL);

-- ============================================================================
-- USER_GROUPS POLICIES
-- ============================================================================

-- Authenticated users can read their own groups
CREATE POLICY "Users can read own groups"
  ON user_groups FOR SELECT
  USING (auth.uid() = user_id);

-- Authenticated users can insert their own groups
CREATE POLICY "Users can insert own groups"
  ON user_groups FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Authenticated users can update their own groups
CREATE POLICY "Users can update own groups"
  ON user_groups FOR UPDATE
  USING (auth.uid() = user_id);

-- Authenticated users can delete their own groups
CREATE POLICY "Users can delete own groups"
  ON user_groups FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================================================
-- TEMPLATES POLICIES
-- ============================================================================

-- Authenticated users can read their own templates
CREATE POLICY "Users can read own templates"
  ON templates FOR SELECT
  USING (auth.uid() = user_id);

-- Authenticated users can insert their own templates
CREATE POLICY "Users can insert own templates"
  ON templates FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Authenticated users can update their own templates
CREATE POLICY "Users can update own templates"
  ON templates FOR UPDATE
  USING (auth.uid() = user_id);

-- Authenticated users can delete their own templates
CREATE POLICY "Users can delete own templates"
  ON templates FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================================================
-- FUNCTIONS AND TRIGGERS
-- ============================================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers to automatically update updated_at
CREATE TRIGGER update_user_profiles_updated_at
  BEFORE UPDATE ON user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_audio_files_updated_at
  BEFORE UPDATE ON audio_files
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_groups_updated_at
  BEFORE UPDATE ON user_groups
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_templates_updated_at
  BEFORE UPDATE ON templates
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Function to create user profile on user registration
-- This will be called via Supabase Auth trigger
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (user_id, quota_limit, quota_used)
  VALUES (NEW.id, 100000, 0); -- Default quota: 100,000 characters
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create user profile when a new user signs up
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
