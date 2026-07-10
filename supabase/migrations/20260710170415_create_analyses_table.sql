/*
# Create analyses table for ScopeGuard

## Summary
Creates the main `analyses` table that stores scope analysis results for the ScopeGuard application.

## New Tables

### analyses
Stores complete AI scope analysis results:
- `id` (text, primary key) — application-generated ID with prefix
- `user_id` (uuid, nullable) — references auth.users; null for anonymous/demo analyses
- `project_name` (text) — name of the project being analyzed
- `client_name` (text) — name of the client
- `provider` (text) — AI provider used: "openai", "gemini", or "mock"
- `recoverable_revenue` (numeric) — total rupee value of out-of-scope work detected
- `average_confidence` (numeric) — AI confidence score (0-100)
- `payload` (jsonb) — full AnalysisResult object for complete retrieval
- `created_at` (timestamptz) — when the analysis was created

## Indexes
- `analyses_user_id_idx` — speeds up per-user history queries
- `analyses_created_at_idx` — speeds up chronological sorting

## Security
- RLS enabled on `analyses`
- Service role (used server-side) bypasses RLS for admin operations
- Authenticated users can SELECT/INSERT/UPDATE/DELETE their own rows (user_id match)
- Anon users can INSERT and SELECT rows where user_id IS NULL (demo mode without auth)

## Notes
1. The server uses the service-role key to bypass RLS for all writes/reads, scoping by user_id explicitly in the query.
2. RLS policies are also set up for any future direct client-side access.
3. user_id is nullable to support demo usage without authentication.
4. The payload column stores the full JSON so retrieval doesn't require joins.
*/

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

-- Anon users can insert analyses without user_id (demo mode)
DROP POLICY IF EXISTS "Anon insert demo analyses" ON public.analyses;
CREATE POLICY "Anon insert demo analyses"
  ON public.analyses FOR INSERT
  TO anon
  WITH CHECK (user_id IS NULL);

-- Anon users can read analyses without user_id (demo mode)
DROP POLICY IF EXISTS "Anon read demo analyses" ON public.analyses;
CREATE POLICY "Anon read demo analyses"
  ON public.analyses FOR SELECT
  TO anon
  USING (user_id IS NULL);
