-- Private, per-user workspace snapshots for cross-device Doomspace sync.
-- Additive only: no existing user data is modified or deleted.
create table if not exists public.doomspace_personal_data (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  workspace_id uuid not null references public.hub_workspaces(id) on delete cascade,
  data jsonb not null default '{"tasks":[],"notes":[],"events":[],"timetable":{},"deleted":{}}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, workspace_id),
  constraint doomspace_personal_data_object check (jsonb_typeof(data) = 'object' and pg_column_size(data) <= 1048576)
);
create index if not exists doomspace_personal_data_workspace_idx on public.doomspace_personal_data (workspace_id, updated_at desc);
alter table public.doomspace_personal_data enable row level security;
drop policy if exists "doomspace personal data belongs to its owner" on public.doomspace_personal_data;
create policy "doomspace personal data belongs to its owner" on public.doomspace_personal_data
  for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
revoke all on public.doomspace_personal_data from anon, authenticated;
grant select, insert, update, delete on public.doomspace_personal_data to authenticated;
comment on table public.doomspace_personal_data is 'Private per-user, per-workspace JSON snapshots for Doomspace tasks, notes, agenda and timetable. Protected by owner-only RLS.';
