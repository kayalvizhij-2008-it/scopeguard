import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

function isConfigured(value?: string): value is string {
  return !!value && !value.includes("your_") && value.length > 10;
}

export function isSupabaseConfigured(): boolean {
  return isConfigured(url) && isConfigured(anonKey);
}

export function hasSupabaseServiceRole(): boolean {
  return isConfigured(url) && isConfigured(serviceKey);
}

/** Browser/client Supabase client (auth + RLS-protected reads). Returns null when unconfigured. */
let browserClient: SupabaseClient | null = null;
export function getSupabaseBrowser(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (!browserClient) {
    browserClient = createClient(url as string, anonKey as string, {
      auth: { persistSession: true, autoRefreshToken: true },
    });
  }
  return browserClient;
}

/** Server-side admin client using the service role key. Returns null when unconfigured. */
export function getSupabaseAdmin(): SupabaseClient | null {
  if (!hasSupabaseServiceRole()) return null;
  return createClient(url as string, serviceKey as string, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
