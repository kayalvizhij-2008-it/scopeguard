-- ScopeGuard Supabase schema (reference copy — applied via MCP migrations)
-- Migration 1: create_analyses_table
-- Migration 2: fix_anon_rls_for_server_side

CREATE TABLE IF NOT EXISTS public.analyses (
  id              text        PRIMARY KEY,
  user_id         uuid        REFERENCES auth.users(id) ON DELETE CASCADE,
  project_name    text        NOT NULL DEFAULT 'Untitled project',
  client_name     text        NOT NULL DEFAULT 'Client',
  provider        text        NOT NULL DEFAULT 'mock',
  recoverable_revenue numeric NOT NULL DEFAULT 0,
  average_confidence  numeric NOT NULL DEFAULT 0,
  payload         jsonb       NOT NULL,
  created_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS analyses_user_id_idx   ON public.analyses (user_id);
CREATE INDEX IF NOT EXISTS analyses_created_at_idx ON public.analyses (created_at DESC);

ALTER TABLE public.analyses ENABLE ROW LEVEL SECURITY;

-- ── Authenticated users (direct client access) ────────────────────────────
CREATE POLICY "Users read own analyses"
  ON public.analyses FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users insert own analyses"
  ON public.analyses FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users delete own analyses"
  ON public.analyses FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- ── Anon role (server-side proxy using the anon key) ──────────────────────
-- The server is trusted to pass the correct user_id; service-role key not
-- required because all mutations go through the Next.js API routes.
CREATE POLICY "Anon insert any analyses"
  ON public.analyses FOR INSERT TO anon
  WITH CHECK (true);

CREATE POLICY "Anon read any analyses"
  ON public.analyses FOR SELECT TO anon
  USING (true);

CREATE POLICY "Anon delete analyses"
  ON public.analyses FOR DELETE TO anon
  USING (true);
