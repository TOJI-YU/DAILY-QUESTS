create table if not exists public.quests (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.quests enable row level security;
drop policy if exists "own row" on public.quests;
create policy "own row" on public.quests for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
grant select, insert, update, delete on public.quests to authenticated;
