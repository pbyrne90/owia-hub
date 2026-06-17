# Data model — Phase 1

The schema lives in [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql);
reference data is in [`supabase/seed.sql`](supabase/seed.sql).

## Tables

| Table | Holds | Notes |
|-------|-------|-------|
| `sports` | The 11 sports | Carries `color`, `display_order`, and `travel_budget` (season A$). Budgets drive the Budget & spend view. |
| `activity_types` | The 9 activity types | Pill colours. Travel Days recoloured to amber so it no longer clashes with Event Training. |
| `people` | Athletes & staff roster | Squad, classification, home base, funding, passport nationality/expiry (typed), visa notes. **No** uploaded scans or emergency-contact PII yet. |
| `trips` | Camps / competitions / tours | The shared "event" object: destination, dates, status, per-category costs + generated `total_cost`, sport (for budget rollup). |
| `trip_legs` | Itinerary items | Flights, transfers, accommodation — ordered. |
| `trip_travellers` | Trip roster | Who's going + a per-person note (e.g. "separate return"). |
| `entries` | Per-person schedule blocks | Powers dashboard, heatmap, monthly, world map. Optionally linked to a `trip`. Has `status` (confirmed/tentative/cancelled) and structured `location_country`. |

## How the modules map to the data

- **Dashboard / Heatmap / Monthly / World map** → `entries` (+ `people`, `activity_types`)
- **Travel & logistics** → `trips` + `trip_legs` + `trip_travellers`
- **Budget & spend** → `trips.total_cost` summed per `sports.travel_budget`
- **Roster & profiles** → `people`
- **Reporting** → computed across `entries` + `trips`
- **Coverage** (physio/S&C present on a trip) → computed from `trip_travellers` joined to `people.role`

## Access model (Phase 1)

Row Level Security is on for every table. Anyone signed in is OWIA staff with
full read/write; anonymous visitors get nothing. Athlete / restricted-file roles
arrive with the file-storage phase.

## Deferred to the file-storage phase

- Document uploads & the **File sharing** module
- Passport scans, emergency-contact PII on profiles
- **Communications** (needs the backend, lands once auth is live)
