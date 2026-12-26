-- Tabelle und Speicherlogik für Leads. Im Supabase SQL Editor ausführen.

create table public.leads (
  id              bigint generated always as identity primary key,
  submission_id   uuid        not null unique,
  created_at      timestamptz not null default now(),
  status          text        not null default 'neu'
                  check (status in ('neu', 'kontaktiert', 'qualifiziert', 'gewonnen', 'verloren')),

  service         text        not null,
  start_time      text        not null,
  budget          text        not null,
  postal_code     text        not null check (postal_code ~ '^[0-9]{5}$'),
  unit_count      text,

  name            text        not null check (char_length(name) between 2 and 120),
  email           text        not null check (char_length(email) <= 160),
  phone           text        not null check (char_length(phone) <= 30),

  -- Nachweis der Einwilligung (Art. 7 Abs. 1 DSGVO)
  consent_at      timestamptz not null default now(),
  consent_version text        not null,
  consent_text    text        not null,

  source          jsonb       not null default '{}',
  notified_at     timestamptz,

  -- Pseudonyme Prüfwerte gegen Spam und Doppeleinsendungen
  dedupe_hash     text        not null,
  ip_hash         text
);

create index leads_dedupe_idx on public.leads (dedupe_hash, created_at);
create index leads_ip_idx on public.leads (ip_hash, created_at) where ip_hash is not null;

-- RLS ohne Policies: Über den öffentlichen Schlüssel ist kein Zugriff möglich.
alter table public.leads enable row level security;
revoke all on public.leads from public, anon, authenticated;
grant select, insert, update, delete on public.leads to service_role;

-- Prüft und speichert in einer Transaktion.
-- Ergebnis: created | replayed | duplicate | rate_limited
create function public.submit_lead(
  p_submission_id   uuid,
  p_service         text,
  p_start_time      text,
  p_budget          text,
  p_postal_code     text,
  p_unit_count      text,
  p_name            text,
  p_email           text,
  p_phone           text,
  p_consent_version text,
  p_consent_text    text,
  p_source          jsonb,
  p_dedupe_hash     text,
  p_ip_hash         text
) returns text
language plpgsql
security invoker
set search_path = ''
as $$
begin
  -- Leads kommen selten; eine gemeinsame Sperre verhindert parallele Doppeleinsendungen einfach und sicher.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext('submit_lead'));

  if exists (select 1 from public.leads where submission_id = p_submission_id) then
    return 'replayed';
  end if;

  if exists (
    select 1 from public.leads
    where dedupe_hash = p_dedupe_hash and created_at > now() - interval '24 hours'
  ) then
    return 'duplicate';
  end if;

  if p_ip_hash is not null and (
    select count(*) from public.leads
    where ip_hash = p_ip_hash and created_at > now() - interval '1 hour'
  ) >= 5 then
    return 'rate_limited';
  end if;

  insert into public.leads (
    submission_id, service, start_time, budget, postal_code, unit_count,
    name, email, phone, consent_version, consent_text, source, dedupe_hash, ip_hash
  ) values (
    p_submission_id, p_service, p_start_time, p_budget, p_postal_code, p_unit_count,
    p_name, p_email, p_phone, p_consent_version, p_consent_text, p_source, p_dedupe_hash, p_ip_hash
  );
  return 'created';
end;
$$;

-- Löschkonzept: IP-Prüfwerte nach 24 Stunden, Anfragen ohne Auftrag nach 6 Monaten.
create function public.purge_expired_leads() returns void
language sql
security invoker
set search_path = ''
as $$
  update public.leads set ip_hash = null
    where ip_hash is not null and created_at < now() - interval '24 hours';
  delete from public.leads
    where status <> 'gewonnen' and created_at < now() - interval '6 months';
$$;

revoke all on function public.submit_lead from public, anon, authenticated;
revoke all on function public.purge_expired_leads from public, anon, authenticated;
grant execute on function public.submit_lead to service_role;
