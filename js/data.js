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
      return { trip, legs: S.trip_legs[id] || [], travellers: S.trip_travellers[id] || [] };
    }
    const { data: trip } = await db.from('trips').select('*, sport:sports(name)').eq('id', id).single();
    const { data: legs } = await db.from('trip_legs').select('*').eq('trip_id', id).order('sort_order');
    const { data: tr } = await db.from('trip_travellers').select('role_note, person:people(full_name)').eq('trip_id', id);
    return {
      trip: trip ? { ...trip, sport: trip.sport && trip.sport.name } : null,
      legs: legs || [],
      travellers: (tr || []).map(x => ({ name: x.person && x.person.full_name, role_note: x.role_note })),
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

  return { isDemo, listSports, listActivityTypes, listPeople, listTrips, getTrip, listEntries, budgetBySport, savePerson, deletePerson };
})();
