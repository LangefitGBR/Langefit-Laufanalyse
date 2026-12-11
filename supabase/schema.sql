-- Laufschule Langefit – Datenbank für die Lauf- und Ganganalyse
-- In Supabase unter "SQL Editor" komplett einfügen und auf "Run" klicken.
-- Vorher in der letzten Zeile die eigene E-Mail-Adresse eintragen.

-- 1. Team: nur diese E-Mail-Adressen dürfen Daten sehen und speichern
create table if not exists public.team_members (
  email text primary key,
  name text,
  added_at timestamptz not null default now()
);

create or replace function public.is_team()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.team_members t
    join auth.users u on lower(u.email) = lower(t.email)
    where u.id = auth.uid()
      and u.email_confirmed_at is not null
  );
$$;

-- 2. Kund:innen
create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  height_cm int,
  birth_year int,
  notes text,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid()
);

-- 3. Termine (eine Analyse-Sitzung mit bis zu vier Videos)
create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  session_date date not null default current_date,
  mode text not null default 'run' check (mode in ('run', 'walk')),
  note text,
  plan jsonb,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid()
);
alter table public.sessions add column if not exists plan jsonb;
create index if not exists sessions_client_idx on public.sessions(client_id, session_date desc);

-- 4. Einzelne Videos/Ansichten eines Termins
create table if not exists public.analyses (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.sessions(id) on delete cascade,
  view text not null check (view in ('sideR', 'sideL', 'front', 'back')),
  height_cm int,
  slow int not null default 1,
  swap boolean not null default false,
  summary jsonb,
  video_path text,
  frames_path text,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid(),
  unique (session_id, view)
);

-- 5. Zugriff nur fürs Team (Row Level Security)
alter table public.team_members enable row level security;
alter table public.clients enable row level security;
alter table public.sessions enable row level security;
alter table public.analyses enable row level security;

drop policy if exists "team liest Team" on public.team_members;
create policy "team liest Team" on public.team_members for select to authenticated using ((select public.is_team()));

drop policy if exists "team clients" on public.clients;
create policy "team clients" on public.clients for all to authenticated using ((select public.is_team())) with check ((select public.is_team()));

drop policy if exists "team sessions" on public.sessions;
create policy "team sessions" on public.sessions for all to authenticated using ((select public.is_team())) with check ((select public.is_team()));

drop policy if exists "team analyses" on public.analyses;
create policy "team analyses" on public.analyses for all to authenticated using ((select public.is_team())) with check ((select public.is_team()));

-- 5b. Freigabe für die Website (nur angemeldete Nutzer; Zugriff zusätzlich über die Regeln oben begrenzt)
grant usage on schema public to authenticated;
grant select on public.team_members to authenticated;
grant select, insert, update, delete on public.clients, public.sessions, public.analyses to authenticated;
revoke execute on function public.is_team() from public, anon;
grant execute on function public.is_team() to authenticated;
revoke all on public.team_members, public.clients, public.sessions, public.analyses from anon;
revoke truncate, trigger, references on public.team_members, public.clients, public.sessions, public.analyses from authenticated;

-- 6. Privater Speicher für Videos und Bewegungsdaten
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('analysen', 'analysen', false, 52428800, array['video/*', 'application/json'])
on conflict (id) do nothing;

drop policy if exists "team liest Dateien" on storage.objects;
create policy "team liest Dateien" on storage.objects for select to authenticated
  using (bucket_id = 'analysen' and (select public.is_team()));
drop policy if exists "team speichert Dateien" on storage.objects;
create policy "team speichert Dateien" on storage.objects for insert to authenticated
  with check (bucket_id = 'analysen' and (select public.is_team()));
drop policy if exists "team ändert Dateien" on storage.objects;
create policy "team ändert Dateien" on storage.objects for update to authenticated
  using (bucket_id = 'analysen' and (select public.is_team()));
drop policy if exists "team löscht Dateien" on storage.objects;
create policy "team löscht Dateien" on storage.objects for delete to authenticated
  using (bucket_id = 'analysen' and (select public.is_team()));

-- 6b. Sturzrisiko-Check (Gehtest)
create table if not exists public.fall_tests (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  test_date date not null default current_date,
  results jsonb not null default '{}'::jsonb,
  note text,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid()
);
create index if not exists fall_tests_client_idx on public.fall_tests(client_id, test_date desc);
alter table public.fall_tests enable row level security;
drop policy if exists "team fall_tests" on public.fall_tests;
create policy "team fall_tests" on public.fall_tests for all to authenticated using ((select public.is_team())) with check ((select public.is_team()));
revoke all on public.fall_tests from anon;
grant select, insert, update, delete on public.fall_tests to authenticated;

-- 7. Erstes Teammitglied: hier die eigene E-Mail-Adresse eintragen
insert into public.team_members (email, name)
values ('DEINE-EMAIL@example.com', 'Inhaber:in')
on conflict (email) do nothing;

-- Weitere Kolleg:innen später:
--   1. Authentication → Users → "Invite user" mit ihrer E-Mail
--   2. Hier im SQL Editor:
--      insert into public.team_members (email, name) values ('kollegin@example.com', 'Name');
