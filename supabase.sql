-- شغّل هذا الكود مرة واحدة في Supabase > SQL Editor
create table if not exists public.user_data (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.user_data enable row level security;

grant select, insert, update on public.user_data to authenticated;

drop policy if exists "Users read own data" on public.user_data;
create policy "Users read own data" on public.user_data
for select to authenticated using (auth.uid() = user_id);

drop policy if exists "Users insert own data" on public.user_data;
create policy "Users insert own data" on public.user_data
for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "Users update own data" on public.user_data;
create policy "Users update own data" on public.user_data
for update to authenticated using (auth.uid() = user_id)
with check (auth.uid() = user_id);
