// Data access layer. Every screen calls these — they don't care whether the
// data comes from sample data (demo) or Supabase (live). Switching is automatic:
// if Supabase isn't configured, demo mode kicks in.

const OWIA_DATA = (function () {
  const db = window.OWIA_DB;          // null when not configured
  const S = window.OWIA_SAMPLE;
  const DEMO = !db;

  function isDemo() { return DEMO; }

  // ── Reference ──────────────────────────────────────────────────────────────
  async function listSports() {
    if (DEMO) return S.sports.slice();
    const { data } = await db.from('sports').select('*').order('display_order');
    return data || [];
  }

  async function listActivityTypes() {
    if (DEMO) return S.activity_types.slice();
    const { data } = await db.from('activity_types').select('*').order('display_order');
    return data || [];
  }

  async function listPeople() {
    if (DEMO) return S.people.slice();
    const { data } = await db.from('people')
      .select('id, full_name, role, squad, home_base, sport:sports(name)')
      .order('full_name');
    return (data || []).map(p => ({ ...p, sport: p.sport && p.sport.name }));
  }

  async function listTrips() {
    if (DEMO) return S.trips.slice();
    const { data } = await db.from('trips')
      .select('*, sport:sports(name)')
      .order('start_date');
    return (data || []).map(t => ({ ...t, sport: t.sport && t.sport.name,
      total_cost: t.total_cost ?? (t.cost_flights + t.cost_accommodation + t.cost_ground + t.cost_other) }));
  }

  async function getTrip(id) {
    if (DEMO) {
      const trip = S.trips.find(t => t.id === id);
      const travellers = (S.trip_travellers[id] || []).map(t => ({ id:(S.people.find(p=>p.full_name===t.name)||{}).id, name:t.name, role_note:t.role_note }));
      return { trip, legs: S.trip_legs[id] || [], travellers };
    }
    const { data: trip } = await db.from('trips').select('*, sport:sports(name)').eq('id', id).single();
    const { data: legs } = await db.from('trip_legs').select('*').eq('trip_id', id).order('sort_order');
    const { data: tr } = await db.from('trip_travellers').select('person_id, role_note, person:people(full_name)').eq('trip_id', id);
    return {
      trip: trip ? { ...trip, sport: trip.sport && trip.sport.name } : null,
      legs: legs || [],
      travellers: (tr || []).map(x => ({ id: x.person_id, name: x.person && x.person.full_name, role_note: x.role_note })),
    };
  }

  async function listEntries() {
    if (DEMO) return S.entries.slice();
    const { data } = await db.from('entries')
      .select('*, person:people(full_name)').order('start_date');
    return (data || []).map(e => ({ ...e, person: e.person && e.person.full_name }));
  }

  // ── Derived: budget per sport ────────────────────────────────────────────────
  async function budgetBySport() {
    const [sports, trips] = await Promise.all([listSports(), listTrips()]);
    return sports.map(s => {
      const sportTrips = trips.filter(t => t.sport === s.name);
      const cost = t => (t.total_cost != null ? t.total_cost
        : t.cost_flights + t.cost_accommodation + t.cost_ground + t.cost_other);
      const spent = sportTrips.filter(t => t.status === 'confirmed').reduce((a, t) => a + cost(t), 0);
      const committed = sportTrips.filter(t => t.status === 'tentative').reduce((a, t) => a + cost(t), 0);
      const allocated = Number(s.travel_budget) || 0;
      return {
        sport: s.name, color: s.color, allocated, spent, committed,
        remaining: allocated - spent - committed,
        used: allocated ? Math.round(((spent + committed) / allocated) * 100) : 0,
        trips: sportTrips,
      };
    });
  }

  // ── Write: people ────────────────────────────────────────────────────────────
  async function savePerson(p) {
    if (DEMO) {
      if (p.id) { const i=S.people.findIndex(x=>x.id===p.id); if(i>=0) S.people[i]={...S.people[i],...p}; }
      else { S.people.push({ ...p, id: 'demo-'+Date.now() }); }
      return null;
    }
    const sports = await listSports();
    const sp = sports.find(s => s.name === p.sport);
    const row = { full_name:p.full_name, role:p.role, squad:p.squad||null, home_base:p.home_base||null, sport_id: sp?sp.id:null };
    const res = p.id ? await db.from('people').update(row).eq('id', p.id) : await db.from('people').insert(row);
    return res.error;
  }

  async function deletePerson(id) {
    if (DEMO) { const i=S.people.findIndex(x=>x.id===id); if(i>=0) S.people.splice(i,1); return null; }
    const res = await db.from('people').delete().eq('id', id);
    return res.error;
  }

  // ── Write: trips ─────────────────────────────────────────────────────────────
  async function saveTrip(t) {
    if (DEMO) {
      if (t.id) { const i=S.trips.findIndex(x=>x.id===t.id); if(i>=0) S.trips[i]={...S.trips[i],...t}; }
      else { S.trips.push({ ...t, id:'demo-'+Date.now() }); }
      return null;
    }
    const sports = await listSports();
    const sp = sports.find(s => s.name === t.sport);
    const row = {
      name:t.name, trip_type:t.trip_type, sport_id: sp?sp.id:null,
      destination_city:t.destination_city||null, destination_country:t.destination_country||null,
      start_date:t.start_date||null, end_date:t.end_date||null, status:t.status,
      cost_flights:t.cost_flights||0, cost_accommodation:t.cost_accommodation||0,
      cost_ground:t.cost_ground||0, cost_other:t.cost_other||0, notes:t.notes||null,
    };
    let tripId = t.id;
    if (t.id) { const r = await db.from('trips').update(row).eq('id', t.id); if (r.error) return r.error; }
    else { const r = await db.from('trips').insert(row).select('id').single(); if (r.error) return r.error; tripId = r.data.id; }
    if (t.travellerIds) {
      await db.from('trip_travellers').delete().eq('trip_id', tripId);
      if (t.travellerIds.length) {
        const r2 = await db.from('trip_travellers').insert(t.travellerIds.map(pid => ({ trip_id: tripId, person_id: pid })));
        if (r2.error) return r2.error;
      }
      // Sync schedule entries from the trip so it shows on the day grid, world map,
      // dashboard and coverage. Trip-derived entries are replaced on every save.
      await db.from('entries').delete().eq('trip_id', tripId);
      if (t.travellerIds.length && t.start_date && t.end_date) {
        const entryRows = t.travellerIds.map(pid => ({
          person_id: pid, trip_id: tripId, activity_type: t.trip_type,
          start_date: t.start_date, end_date: t.end_date,
          location_city: t.destination_city||null, location_country: t.destination_country||null,
          status: t.status,
        }));
        const r3 = await db.from('entries').insert(entryRows);
        if (r3.error) return r3.error;
      }
    }
    return null;
  }

  async function deleteTrip(id) {
    if (DEMO) { const i=S.trips.findIndex(x=>x.id===id); if(i>=0) S.trips.splice(i,1); return null; }
    await db.from('entries').delete().eq('trip_id', id);   // remove this trip's auto entries
    const res = await db.from('trips').delete().eq('id', id);
    return res.error;
  }

  // ── Write: schedule entries ──────────────────────────────────────────────────
  async function saveEntry(e) {
    if (DEMO) {
      if (e.id) { const i=S.entries.findIndex(x=>x.id===e.id); if(i>=0) S.entries[i]={...S.entries[i],...e}; }
      else { S.entries.push({ ...e, id:'demo-'+Date.now() }); }
      return null;
    }
    const row = { person_id:e.person_id, activity_type:e.activity_type, start_date:e.start_date, end_date:e.end_date,
      location_city:e.location_city||null, location_country:e.location_country||null, status:e.status, notes:e.notes||null };
    const res = e.id ? await db.from('entries').update(row).eq('id', e.id) : await db.from('entries').insert(row);
    return res.error;
  }

  async function deleteEntry(id) {
    if (DEMO) { const i=S.entries.findIndex(x=>x.id===id); if(i>=0) S.entries.splice(i,1); return null; }
    const res = await db.from('entries').delete().eq('id', id);
    return res.error;
  }

  // ── Write: itinerary legs ────────────────────────────────────────────────────
  async function saveLeg(l) {
    if (DEMO) { (S.trip_legs[l.trip_id]=S.trip_legs[l.trip_id]||[]).push(l); return null; }
    const row = { trip_id:l.trip_id, kind:l.kind, title:l.title, detail:l.detail||null,
      from_location:l.from_location||null, to_location:l.to_location||null,
      depart_local:l.depart_local||null, arrive_local:l.arrive_local||null,
      on_date:l.on_date||null, sort_order:l.sort_order||0 };
    const res = l.id ? await db.from('trip_legs').update(row).eq('id', l.id) : await db.from('trip_legs').insert(row);
    return res.error;
  }
  async function deleteLeg(id) {
    if (DEMO) return null;
    const res = await db.from('trip_legs').delete().eq('id', id);
    return res.error;
  }

  // ── Derived: coverage per trip (support staff by discipline) ─────────────────
  async function coverage() {
    const trips = await listTrips();
    let rows = [];
    if (DEMO) {
      rows = Object.entries(S.trip_travellers||{}).flatMap(([tid,arr]) => arr.map(a => {
        const p = S.people.find(pp=>pp.full_name===a.name) || {};
        return { trip_id: tid, name: a.name, role: p.role };
      }));
    } else {
      const { data } = await db.from('trip_travellers').select('trip_id, person:people(full_name, role)');
      rows = (data||[]).map(x => ({ trip_id: x.trip_id, name: x.person&&x.person.full_name, role: x.person&&x.person.role }));
    }
    const disc = role => {
      const r = (role||'').toLowerCase();
      if (r.indexOf('physio')>=0) return 'physio';
      if (r.indexOf('s&c')>=0 || r.indexOf('strength')>=0) return 'snc';
      if (r.indexOf('medical')>=0) return 'medical';
      return null;
    };
    return trips.map(t => {
      const g = { physio:[], snc:[], medical:[] };
      rows.filter(r=>r.trip_id===t.id).forEach(r => { const d=disc(r.role); if(d) g[d].push(r.name); });
      return { trip: t, ...g };
    });
  }

  return { isDemo, listSports, listActivityTypes, listPeople, listTrips, getTrip, listEntries, budgetBySport, savePerson, deletePerson, saveTrip, deleteTrip, saveEntry, deleteEntry, saveLeg, deleteLeg, coverage };
})();
