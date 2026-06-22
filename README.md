# OWIA Performance Hub — platform

A staff-facing athlete-operations platform for the Olympic Winter Institute of
Australia: whereabouts, schedules, travel & logistics, per-sport travel budgets,
roster, and reporting.

Successor to the single-file read-only hub. This version has real accounts and a
shared database (Supabase), so staff see the same data across devices, privately.

## Stack

- **Frontend:** static HTML/CSS/JS, no build step. The Supabase client loads from
  a CDN, so the app runs by serving these files — no Node/npm required.
- **Backend:** [Supabase](https://supabase.com) — PostgreSQL database + Auth.
  (Standard Postgres underneath, so it ports to Azure/another host later if OWIA
  IT requires it.)
- **File storage:** not in this phase — added later for documents/passports.

## Setup (≈5 minutes, do this when ready)

You create the Supabase project — I can't create accounts on your behalf.

1. Sign up at [supabase.com](https://supabase.com) and create a new project
   (choose the **Sydney** region for data residency). Set a database password and
   keep it safe.
2. In the project, open **SQL editor** → paste the contents of
   `supabase/migrations/0001_init.sql` → run. Then do the same with
   `supabase/seed.sql`.
3. Go to **Project settings → API** and copy:
   - the **Project URL**
   - the **anon / public** key  ← this one only
4. Copy `js/config.example.js` to `js/config.js` and paste those two values in.
   - ⚠️ Never use the `service_role` / secret key in the frontend. `config.js` is
     git-ignored so it won't be committed.
5. Create your staff login: **Authentication → Users → Add user** (email +
   password). That's what you'll sign in with.

Then open the app (see below) and sign in.

## Running it

Because it uses the Supabase CDN client and plain script tags, you can open
`index.html` directly. For a clean local server (recommended), use any static
server you have available, or just deploy the folder to a private static host.

> Share the two non-secret config values (Project URL + anon key) with me and I
> can wire up and verify each module as it's built.

## Project layout

```
index.html              app shell + login gate
css/app.css             styling
js/config.example.js    template for your Supabase keys (copy to config.js)
js/db.js                Supabase client singleton
js/auth.js              staff login/logout/session
supabase/
  migrations/0001_init.sql   schema + Row Level Security
  seed.sql                   sports + activity types
SCHEMA.md               data model overview
```

## Theme

Alpine Summit: snowy mountain + snowflake header, alpine-blue palette, falling
snow on the login screen, and original per-sport icons (no Olympic marks — those
are IOC-protected).

## Build status

- [x] Schema + seed
- [x] Project scaffold + staff login gate
- [x] Demo mode with sample data (open `index.html` to preview, no Supabase needed)
- [x] Dashboard (basic)
- [x] Travel & logistics module (trip list + detail: itinerary, party, cost)
- [x] Budget & spend module (per-sport bars, rolled up from trip costs)
- [x] Roster (list by sport)
- [x] Reporting (spend by sport; more once schedule data is migrated)
- [x] Connect live Supabase (config.js set)
- [x] Add / edit / delete people (saves to the live database)
- [x] Add / edit / delete trips (core fields, costs, travelling party)
- [x] People migration script (supabase/migrate_people.sql — 126 people)
- [x] Add / edit / delete schedule entries
- [x] Whereabouts day grid (Excel-style person × day, drag to add, click bar to edit; OWIA colour palette)
- [x] World map (live whereabouts on a chosen date; Leaflet + 241-location geocoder)
- [x] Trip itinerary (legs) editor
- [x] Coverage planner (physio/S&C/medical per camp & comp; gap flags)
- [ ] Visa & passport alerts (needs passport fields on profiles) — next
- [ ] Schedule data migration
- [ ] *Later:* file storage → File sharing, document attachments, Communications
