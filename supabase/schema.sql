-- Literary Kingdoms: online save (optional sign-in).
-- Run once in the Supabase SQL editor (Dashboard > SQL Editor > New query > paste > Run).
-- Safe to run again: every statement checks before it creates.
--
-- Data kept: the player's save (version 1 JSON), an optional nickname, a research-consent
-- flag (off by default) and translation suggestions sent to Master Aria. Sign-in itself
-- (email, or Google account) is kept by Supabase Auth. Nothing else is collected.
-- Row-level security: each signed-in player can read and write only their own rows.

-- 1. Profiles: one row per player.
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nickname text check (nickname is null or char_length(nickname) <= 40),
  research_consent boolean not null default false,
  research_consent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Saves: one save per player, the game's version 1 save JSON.
create table if not exists public.saves (
  user_id uuid primary key references auth.users (id) on delete cascade,
  save_version integer not null default 1 check (save_version = 1),
  data jsonb not null check (jsonb_typeof(data) = 'object' and pg_column_size(data) < 1000000),
  data_hash text not null check (char_length(data_hash) <= 64),
  updated_at timestamptz not null default now()
);

-- 3. Translation suggestions for the letters to Master Aria.
create table if not exists public.translation_suggestions (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  line_id text not null check (char_length(line_id) between 1 and 120),
  suggestion text not null check (char_length(suggestion) between 1 and 2000),
  reason text check (reason is null or char_length(reason) <= 1000),
  created_at timestamptz not null default now()
);
create index if not exists translation_suggestions_user_idx on public.translation_suggestions (user_id);

-- The server, not the device, stamps every change. The sync rule compares these times.
create or replace function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists saves_touch on public.saves;
create trigger saves_touch before insert or update on public.saves
  for each row execute function public.touch_updated_at();
drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before insert or update on public.profiles
  for each row execute function public.touch_updated_at();

-- Row-level security.
alter table public.profiles enable row level security;
alter table public.saves enable row level security;
alter table public.translation_suggestions enable row level security;

-- Signed-out visitors (the anon role) get nothing.
revoke all on public.profiles, public.saves, public.translation_suggestions from anon;
grant select, insert, update, delete on public.profiles, public.saves to authenticated;
grant select, insert, delete on public.translation_suggestions to authenticated;

drop policy if exists "own profile: read" on public.profiles;
create policy "own profile: read" on public.profiles for select to authenticated using ((select auth.uid()) = id);
drop policy if exists "own profile: create" on public.profiles;
create policy "own profile: create" on public.profiles for insert to authenticated with check ((select auth.uid()) = id);
drop policy if exists "own profile: change" on public.profiles;
create policy "own profile: change" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
drop policy if exists "own profile: delete" on public.profiles;
create policy "own profile: delete" on public.profiles for delete to authenticated using ((select auth.uid()) = id);

drop policy if exists "own save: read" on public.saves;
create policy "own save: read" on public.saves for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "own save: create" on public.saves;
create policy "own save: create" on public.saves for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "own save: change" on public.saves;
create policy "own save: change" on public.saves for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "own save: delete" on public.saves;
create policy "own save: delete" on public.saves for delete to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "own suggestions: read" on public.translation_suggestions;
create policy "own suggestions: read" on public.translation_suggestions for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "own suggestions: send" on public.translation_suggestions;
create policy "own suggestions: send" on public.translation_suggestions for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "own suggestions: delete" on public.translation_suggestions;
create policy "own suggestions: delete" on public.translation_suggestions for delete to authenticated using ((select auth.uid()) = user_id);

-- Research use: only rows whose owner opted in. Use this view (in the dashboard, as the
-- project owner) for research exports; never query the tables directly for research.
create or replace view public.research_saves with (security_invoker = true) as
  select s.user_id, s.data, s.updated_at
  from public.saves s
  join public.profiles p on p.id = s.user_id
  where p.research_consent;
revoke all on public.research_saves from anon, authenticated;

-- Players delete their own account (Profile > Delete my account).
-- Removes the sign-in account; the save, profile and suggestions go with it (on delete cascade).
-- Runs with the owner's rights, but only ever for the player who calls it.
create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
begin
  if me is null then
    raise exception 'Not signed in' using errcode = '42501';
  end if;
  delete from public.translation_suggestions where user_id = me;
  delete from public.saves where user_id = me;
  delete from public.profiles where id = me;
  delete from auth.users where id = me;
end;
$$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
