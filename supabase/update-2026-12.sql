-- Laufschule Langefit – Update Dezember 2026
-- Einmal komplett im Supabase "SQL Editor" einfügen und auf "Run" klicken.
-- Kann gefahrlos mehrfach ausgeführt werden. Bestehende Kund:innen, Termine und Videos bleiben unverändert.
--
-- Teil A: Sicherheit nachschärfen (Ergebnis des Sicherheits-Checks)
-- Teil B: Neue Tabelle für den Sturzrisiko-Check (Gehtest)


-- =====================================================================
-- Teil A: Sicherheit
-- =====================================================================

-- A1. Teamprüfung über die bestätigte Anmeldung statt nur über die E-Mail im Login-Token.
--     Zählt nur, wer ein Konto mit bestätigter E-Mail hat und in der Teamliste steht.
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

-- A2. Nicht angemeldete Besucher dürfen die Teamprüfung gar nicht erst aufrufen.
revoke execute on function public.is_team() from public, anon;
grant execute on function public.is_team() to authenticated;

-- A3. Überflüssige Rechte entfernen. TRUNCATE (alles löschen) umgeht die Zugriffsregeln
--     und wird von der App nie gebraucht; nicht angemeldete Besucher brauchen gar keine Tabellenrechte.
revoke all on public.team_members, public.clients, public.sessions, public.analyses from anon;
revoke truncate, trigger, references on public.team_members, public.clients, public.sessions, public.analyses from authenticated;

-- A4. Zugriffsregeln: Teamprüfung einmal pro Abfrage statt einmal pro Zeile (gleiche Wirkung, schneller).
drop policy if exists "team liest Team" on public.team_members;
create policy "team liest Team" on public.team_members for select to authenticated using ((select public.is_team()));
drop policy if exists "team clients" on public.clients;
create policy "team clients" on public.clients for all to authenticated using ((select public.is_team())) with check ((select public.is_team()));
drop policy if exists "team sessions" on public.sessions;
create policy "team sessions" on public.sessions for all to authenticated using ((select public.is_team())) with check ((select public.is_team()));
drop policy if exists "team analyses" on public.analyses;
create policy "team analyses" on public.analyses for all to authenticated using ((select public.is_team())) with check ((select public.is_team()));

-- A5. Videospeicher: nur Videos und Bewegungsdaten, höchstens 50 MB pro Datei
--     (bei einem größeren Supabase-Tarif hier und in config.js anpassen).
update storage.buckets
set file_size_limit = 52428800,
    allowed_mime_types = array['video/*', 'application/json']
where id = 'analysen';


-- =====================================================================
-- Teil B: Sturzrisiko-Check (Gehtest)
-- =====================================================================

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


-- Kontrolle: sollte eine Zeile pro Tabelle mit "true" zeigen
select c.relname as tabelle, c.relrowsecurity as zugriffsregeln_aktiv
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind = 'r'
order by 1;
