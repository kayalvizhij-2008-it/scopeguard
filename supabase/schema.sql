-- ScopeGuard Supabase schema
-- This file documents the schema that's been applied via the Supabase MCP tools.
-- It is kept in sync for reference; run via the MCP tool (not this file directly).

CREATE TABLE IF NOT EXISTS public.analyses (
  id text PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  project_name text NOT NULL DEFAULT 'Untitled project',
  client_name text NOT NULL DEFAULT 'Client',
  provider text NOT NULL DEFAULT 'mock',
  recoverable_revenue numeric NOT NULL DEFAULT 0,
  average_confidence numeric NOT NULL DEFAULT 0,
  payload jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS analyses_user_id_idx ON public.analyses (user_id);
CREATE INDEX IF NOT EXISTS analyses_created_at_idx ON public.analyses (created_at DESC);

-- Row Level Security
ALTER TABLE public.analyses ENABLE ROW LEVEL SECURITY;

-- Authenticated users can read their own analyses
DROP POLICY IF EXISTS "Users read own analyses" ON public.analyses;
CREATE POLICY "Users read own analyses"
  ON public.analyses FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Authenticated users can insert their own analyses
DROP POLICY IF EXISTS "Users insert own analyses" ON public.analyses;
CREATE POLICY "Users insert own analyses"
  ON public.analyses FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Authenticated users can delete their own analyses
DROP POLICY IF EXISTS "Users delete own analyses" ON public.analyses;
CREATE POLICY "Users delete own analyses"
  ON public.analyses FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Anon users can insert demo analyses (no auth required)
DROP POLICY IF EXISTS "Anon insert demo analyses" ON public.analyses;
CREATE POLICY "Anon insert demo analyses"
  ON public.analyses FOR INSERT
  TO anon
  WITH CHECK (user_id IS NULL);

-- Anon users can read demo analyses
DROP POLICY IF EXISTS "Anon read demo analyses" ON public.analyses;
CREATE POLICY "Anon read demo analyses"
  ON public.analyses FOR SELECT
  TO anon
  USING (user_id IS NULL);

-- NOTE: The server uses the anon key with explicit user_id filtering.
-- The service-role key (if configured) bypasses RLS for admin operations.
