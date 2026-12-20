-- Run in Supabase SQL Editor, then enable anonymous sign-ins in Supabase Authentication.
-- Phone numbers are private: the client may only access its own row.
create table if not exists public.resident_registrations (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (char_length(btrim(full_name)) between 2 and 100),
  phone text not null check (phone ~ '^\+[1-9][0-9]{7,14}$'),
  region text not null check (region = 'tashkent-city'),
  district text not null check (district = 'yashnobod'),
  mahalla_id text not null check (mahalla_id in ('yangi-shahar', 'bunyodkor', 'dostlik', 'farhod', 'salar')),
  updated_at timestamptz not null default now()
);
alter table public.resident_registrations enable row level security;
revoke all on public.resident_registrations from public, anon, authenticated;
grant select, insert, update, delete on public.resident_registrations to authenticated;
drop policy if exists "registration read own" on public.resident_registrations;
drop policy if exists "registration insert own" on public.resident_registrations;
drop policy if exists "registration update own" on public.resident_registrations;
drop policy if exists "registration delete own" on public.resident_registrations;
create policy "registration read own" on public.resident_registrations for select to authenticated using (user_id = (select auth.uid()));
create policy "registration insert own" on public.resident_registrations for insert to authenticated with check (user_id = (select auth.uid()));
create policy "registration update own" on public.resident_registrations for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "registration delete own" on public.resident_registrations for delete to authenticated using (user_id = (select auth.uid()));

-- Keep the existing SMS-only community chat separate from anonymous registrations.
-- This migration may run before or after community-chat.sql; see also community-chat.sql.
do $$
begin
  if to_regclass('public.community_profiles') is not null then
    execute 'drop policy if exists "community requires verified login" on public.community_profiles';
    execute $policy$create policy "community requires verified login" on public.community_profiles as restrictive for all to authenticated using (coalesce((select auth.jwt()->>'is_anonymous')::boolean, true) = false) with check (coalesce((select auth.jwt()->>'is_anonymous')::boolean, true) = false)$policy$;
  end if;
  if to_regclass('public.community_messages') is not null then
    execute 'drop policy if exists "community requires verified login" on public.community_messages';
    execute $policy$create policy "community requires verified login" on public.community_messages as restrictive for all to authenticated using (coalesce((select auth.jwt()->>'is_anonymous')::boolean, true) = false) with check (coalesce((select auth.jwt()->>'is_anonymous')::boolean, true) = false)$policy$;
  end if;
end $$;
