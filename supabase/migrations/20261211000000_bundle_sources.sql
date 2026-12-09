-- Hand-written questions of the subscriber-only sets (scripts/starter/set{k}-*.json, k > 2). The
-- repository is public, so they live here instead: RLS on and no policy, so only the service role
-- reads or writes them. scripts/starter/premium.mjs pulls them before a build and pushes them after.
create table if not exists public.bundle_sources (
  file text primary key check (file ~ '^set([3-9]|[1-9][0-9])-(twk|tiu|tkp)\.json$'),
  content jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.bundle_sources enable row level security;
revoke all on public.bundle_sources from anon, authenticated;
