-- OWIA Performance Hub — platform schema
-- Phase 1: data + views. No file storage, no document/PII tables yet (added later).
-- Run this in the Supabase SQL editor (or via the Supabase CLI) on a fresh project.

create extension if not exists "pgcrypto";

-- ─────────────────────────────────────────────────────────────────────────────
-- Reference tables
-- ─────────────────────────────────────────────────────────────────────────────

create table sports (
  id            uuid primary key default gen_random_uuid(),
  name          text not null unique,
  display_order int  not null default 0,
  color         text not null default '#4472C4',
  travel_budget numeric(12,2) not null default 0,   -- season travel budget (A$)
  created_at    timestamptz not null default now()
);

create table activity_types (
  id            uuid primary key default gen_random_uuid(),
  name          text not null unique,
  bg            text not null,   -- pill background colour
  fg            text not null,   -- pill text colour
  display_order int  not null default 0
);

-- ─────────────────────────────────────────────────────────────────────────────
-- People (athletes & staff). Excludes uploaded passport scans + emergency-contact
-- PII for now — those arrive with the file-storage phase.
-- ─────────────────────────────────────────────────────────────────────────────

create table people (
  id                  uuid primary key default gen_random_uuid(),
  full_name           text not null,
  sport_id            uuid references sports(id) on delete set null,
  role                text not null default 'Athlete',
  squad               text,              -- e.g. Podium / Development
  classification      text,              -- para classification, nullable
  home_base           text,
  funding             text,
  date_of_birth       date,
  passport_nationality text,             -- typed field (not a scan)
  passport_expiry     date,
  visa_notes          text,
  is_active           boolean not null default true,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────────────────────
-- Trips / events — shared objects (camps, competitions, tours).
-- One record holds the roster, itinerary legs and cost; the budget view rolls
-- these up per sport. "Events as objects" and "Travel & logistics" are the same
-- entity here.
-- ─────────────────────────────────────────────────────────────────────────────

create table trips (
  id                 uuid primary key default gen_random_uuid(),
  name               text not null,
  trip_type          text not null default 'Training Camps',  -- matches an activity_types.name
  sport_id           uuid references sports(id) on delete set null,
  destination_city   text,
  destination_country text,
  start_date         date,
  end_date           date,
  status             text not null default 'tentative'
                       check (status in ('confirmed','tentative','cancelled')),
  cost_flights       numeric(12,2) not null default 0,
  cost_accommodation numeric(12,2) not null default 0,
  cost_ground        numeric(12,2) not null default 0,
  cost_other         numeric(12,2) not null default 0,
  total_cost         numeric(12,2) generated always as
                       (cost_flights + cost_accommodation + cost_ground + cost_other) stored,
  notes              text,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  check (end_date is null or start_date is null or end_date >= start_date)
);

-- Itinerary items for a trip (flights, transfers, accommodation).
create table trip_legs (
  id            uuid primary key default gen_random_uuid(),
  trip_id       uuid not null references trips(id) on delete cascade,
  kind          text not null check (kind in ('flight','transfer','accommodation','other')),
  title         text not null,
  detail        text,
  from_location text,
  to_location   text,
  depart_local  text,   -- free text incl. timezone, e.g. '14:20 AEDT'
  arrive_local  text,
  on_date       date,
  sort_order    int not null default 0
);

-- Who is on a trip (the roster). Coverage (physio/S&C/medical present?) is
-- computed in the app from these travellers' roles — no separate table needed.
create table trip_travellers (
  trip_id   uuid not null references trips(id) on delete cascade,
  person_id uuid not null references people(id) on delete cascade,
  role_note text,        -- e.g. 'separate return', 'arrives 27 Nov'
  primary key (trip_id, person_id)
);

-- ─────────────────────────────────────────────────────────────────────────────
-- Schedule entries — per-person blocks that power the dashboard, heatmap,
-- monthly calendar and world map. May link to a trip (so a trip populates each
-- traveller's calendar) or stand alone (e.g. a home break).
-- ─────────────────────────────────────────────────────────────────────────────

create table entries (
  id               uuid primary key default gen_random_uuid(),
  person_id        uuid not null references people(id) on delete cascade,
  trip_id          uuid references trips(id) on delete set null,
  activity_type    text not null,        -- matches an activity_types.name
  start_date       date not null,
  end_date         date not null,
  location_city    text,
  location_country text,
  status           text not null default 'confirmed'
                     check (status in ('confirmed','tentative','cancelled')),
  notes            text,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  check (end_date >= start_date)
);

create index entries_person_idx   on entries(person_id);
create index entries_dates_idx    on entries(start_date, end_date);
create index entries_trip_idx     on entries(trip_id);
create index trips_sport_idx      on trips(sport_id);
create index travellers_person_idx on trip_travellers(person_id);

-- ─────────────────────────────────────────────────────────────────────────────
-- updated_at maintenance
-- ─────────────────────────────────────────────────────────────────────────────

create or replace function set_updated_at() returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger people_set_updated  before update on people  for each row execute function set_updated_at();
create trigger trips_set_updated   before update on trips   for each row execute function set_updated_at();
create trigger entries_set_updated before update on entries for each row execute function set_updated_at();

-- ─────────────────────────────────────────────────────────────────────────────
-- Row Level Security
-- Phase 1 access model: anyone signed in is OWIA staff with full access.
-- Anonymous (not logged in) gets nothing. Athlete / restricted roles come later
-- alongside file storage.
-- ─────────────────────────────────────────────────────────────────────────────

alter table sports          enable row level security;
alter table activity_types  enable row level security;
alter table people          enable row level security;
alter table trips           enable row level security;
alter table trip_legs       enable row level security;
alter table trip_travellers enable row level security;
alter table entries         enable row level security;

create policy "staff full access" on sports          for all to authenticated using (true) with check (true);
create policy "staff full access" on activity_types  for all to authenticated using (true) with check (true);
create policy "staff full access" on people          for all to authenticated using (true) with check (true);
create policy "staff full access" on trips           for all to authenticated using (true) with check (true);
create policy "staff full access" on trip_legs       for all to authenticated using (true) with check (true);
create policy "staff full access" on trip_travellers for all to authenticated using (true) with check (true);
create policy "staff full access" on entries         for all to authenticated using (true) with check (true);
