-- GLOBAL BUSINESS: private per-user cloud workspace
-- Run the complete script in Supabase Dashboard > SQL Editor > New query.
create table if not exists public.gb_workspaces (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.gb_workspaces enable row level security;
drop policy if exists "Users can read own GLOBAL BUSINESS workspace" on public.gb_workspaces;
create policy "Users can read own GLOBAL BUSINESS workspace" on public.gb_workspaces for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Users can create own GLOBAL BUSINESS workspace" on public.gb_workspaces;
create policy "Users can create own GLOBAL BUSINESS workspace" on public.gb_workspaces for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Users can update own GLOBAL BUSINESS workspace" on public.gb_workspaces;
create policy "Users can update own GLOBAL BUSINESS workspace" on public.gb_workspaces for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select, insert, update on public.gb_workspaces to authenticated;
