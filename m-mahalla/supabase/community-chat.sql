-- Run in a new Supabase project SQL editor. Auth phone/SMS provider must be configured separately.
create table if not exists public.community_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(btrim(display_name)) between 2 and 80),
  mahalla_id text not null check (mahalla_id in ('yangi-shahar', 'bunyodkor', 'dostlik', 'farhod', 'salar')),
  discoverable boolean not null default false,
  updated_at timestamptz not null default now()
);
create table if not exists public.community_messages (
  id bigint generated always as identity primary key,
  sender_id uuid not null references auth.users(id) on delete cascade,
  recipient_id uuid references auth.users(id) on delete cascade,
  mahalla_id text not null,
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  created_at timestamptz not null default now(),
  check (recipient_id is null or recipient_id <> sender_id)
);
create index if not exists community_messages_room_time on public.community_messages (mahalla_id, created_at desc);
alter table public.community_profiles enable row level security;
alter table public.community_messages enable row level security;
revoke all on public.community_profiles, public.community_messages from anon, authenticated;
grant select, insert, update on public.community_profiles to authenticated;
grant select on public.community_messages to authenticated;
grant insert (sender_id, recipient_id, mahalla_id, body) on public.community_messages to authenticated;
grant usage, select on sequence public.community_messages_id_seq to authenticated;
create policy "profile self read" on public.community_profiles for select to authenticated using (user_id = auth.uid());
create policy "profile self insert" on public.community_profiles for insert to authenticated with check (user_id = auth.uid());
create policy "profile self update" on public.community_profiles for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Only names and IDs of opted-in users from the caller's selected mahalla are exposed.
create or replace function public.community_people(search_text text default '')
returns table (user_id uuid, display_name text)
language sql stable security definer set search_path = '' as $$
  select p.user_id, p.display_name from public.community_profiles p
  join public.community_profiles me on me.user_id = auth.uid()
  where me.discoverable and p.discoverable and p.mahalla_id = me.mahalla_id
    and p.user_id <> auth.uid() and char_length(search_text) <= 80
    and position(lower(btrim(search_text)) in lower(p.display_name)) > 0
  order by p.display_name, p.user_id limit 50;
$$;
revoke all on function public.community_people(text) from public, anon;
grant execute on function public.community_people(text) to authenticated;

-- Small security-definer predicates avoid giving callers access to other profiles' private rows.
create or replace function public.community_can_read(room text, sender uuid, recipient uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.community_profiles me where me.user_id = auth.uid() and me.discoverable and me.mahalla_id = room)
    and (recipient is null or sender = auth.uid() or recipient = auth.uid());
$$;
create or replace function public.community_can_send(room text, recipient uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.community_profiles me where me.user_id = auth.uid() and me.discoverable and me.mahalla_id = room)
    and (recipient is null or exists (select 1 from public.community_profiles p where p.user_id = recipient and p.discoverable and p.mahalla_id = room));
$$;
revoke all on function public.community_can_read(text,uuid,uuid), public.community_can_send(text,uuid) from public, anon;
grant execute on function public.community_can_read(text,uuid,uuid), public.community_can_send(text,uuid) to authenticated;
create policy "community message read" on public.community_messages for select to authenticated using (public.community_can_read(mahalla_id, sender_id, recipient_id));
create policy "community message send" on public.community_messages for insert to authenticated with check (sender_id = auth.uid() and public.community_can_send(mahalla_id, recipient_id));

-- Anonymous registrations do not confer access to SMS-authenticated chat.
drop policy if exists "community requires verified login" on public.community_profiles;
create policy "community requires verified login" on public.community_profiles as restrictive for all to authenticated using (coalesce((select auth.jwt()->>'is_anonymous')::boolean, true) = false) with check (coalesce((select auth.jwt()->>'is_anonymous')::boolean, true) = false);
drop policy if exists "community requires verified login" on public.community_messages;
create policy "community requires verified login" on public.community_messages as restrictive for all to authenticated using (coalesce((select auth.jwt()->>'is_anonymous')::boolean, true) = false) with check (coalesce((select auth.jwt()->>'is_anonymous')::boolean, true) = false);
