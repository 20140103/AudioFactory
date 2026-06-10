# Supabase Database Migrations

This directory contains database migrations for the AudioFactory project.

## Structure

- `migrations/` - SQL migration files
- `config.toml` - Supabase CLI configuration for local development

## Migration Naming Convention

Migrations follow the format: `YYYYMMDDHHMMSS_description.sql`

Example: `20241218000000_initial_schema.sql`

## Running Migrations

### Local Development (Supabase CLI)

1. **Start local Supabase:**
   ```bash
   supabase start
   ```

2. **Apply migrations:**
   ```bash
   supabase db reset  # Resets and applies all migrations
   # OR
   supabase migration up  # Applies pending migrations
   ```

3. **Create a new migration:**
   ```bash
   supabase migration new <description>
   ```

### Remote Supabase Project

1. **Link to remote project:**
   ```bash
   supabase link --project-ref <project-ref>
   ```

2. **Push migrations:**
   ```bash
   supabase db push
   ```

## Database Schema

### Tables

- **user_profiles** - Extended user information (quota, preferences)
- **audio_files** - Audio file metadata
- **user_groups** - User-created groups for organizing audio files
- **templates** - Saved parameter templates

### Row Level Security (RLS)

All tables have RLS enabled with policies for:
- **Authenticated users**: Can only access their own data
- **Anonymous users (guests)**: Can insert/read temporary audio files (user_id = NULL)

### Important Notes

- All tables use `snake_case` naming convention
- All tables have `created_at` and `updated_at` timestamps
- RLS policies ensure data isolation between users
- Guest users can create temporary audio files (cleaned up by scheduled jobs)
