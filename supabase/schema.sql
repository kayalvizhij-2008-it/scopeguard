-- ScopeGuard Supabase schema (optional)
-- Run this in the Supabase SQL editor to enable cloud persistence & multi-user history.
-- Without Supabase configured, ScopeGuard falls back to a local JSON file store.

create table if not exists public.analyses (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade,
  project_name text not null default 'Untitled project',
  client_name text not null default 'Client',
  provider text not null default 'mock',
  recoverable_revenue numeric not null default 0,
  average_confidence numeric not null default 0,
  payload jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists analyses_user_id_idx on public.analyses (user_id);
create index if not exists analyses_created_at_idx on public.analyses (created_at desc);

-- Row Level Security: each user can only see and manage their own analyses.
alter table public.analyses enable row level security;

drop policy if exists "Users read own analyses" on public.analyses;
create policy "Users read own analyses"
  on public.analyses for select
  using (auth.uid() = user_id);

drop policy if exists "Users insert own analyses" on public.analyses;
create policy "Users insert own analyses"
  on public.analyses for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users delete own analyses" on public.analyses;
create policy "Users delete own analyses"
  on public.analyses for delete
  using (auth.uid() = user_id);

-- NOTE: The server uses the service-role key (which bypasses RLS) for writes/reads
-- and scopes queries by user_id explicitly. The policies above protect any direct
-- client-side access with the anon key.
