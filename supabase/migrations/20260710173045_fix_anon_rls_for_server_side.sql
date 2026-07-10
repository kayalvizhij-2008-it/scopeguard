-- Allow server-side anon key to insert analyses with any user_id
-- This is needed because the app uses the anon key server-side (no service role key)
-- and the server is trusted to set the correct user_id when persisting analyses.
DROP POLICY IF EXISTS "Anon insert demo analyses" ON public.analyses;
CREATE POLICY "Anon insert any analyses"
  ON public.analyses FOR INSERT
  TO anon
  WITH CHECK (true);

-- Also allow anon key to read analyses by user_id (for history queries from server)
DROP POLICY IF EXISTS "Anon read demo analyses" ON public.analyses;
CREATE POLICY "Anon read any analyses"
  ON public.analyses FOR SELECT
  TO anon
  USING (true);

-- Allow anon key to delete analyses (for server-side delete operations)
DROP POLICY IF EXISTS "Anon delete analyses" ON public.analyses;
CREATE POLICY "Anon delete analyses"
  ON public.analyses FOR DELETE
  TO anon
  USING (true);
