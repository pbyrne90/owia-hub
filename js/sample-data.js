// Sample data for demo mode (when Supabase isn't configured yet).
// Lets you open the app and see every screen working with realistic content.
// Replaced by live data once js/config.js is filled in.

window.OWIA_SAMPLE = {
  sports: [
    { name: 'Mogul Skiing',  color: '#2E75B6', travel_budget: 120000 },
    { name: 'Aerial Skiing', color: '#1F3864', travel_budget: 110000 },
    { name: 'Park & Pipe',   color: '#375623', travel_budget: 95000 },
    { name: 'Para Alpine',   color: '#833C00', travel_budget: 80000 },
    { name: 'Cross Country', color: '#3F3151', travel_budget: 60000 },
  ],

  activity_types: [
    { name: 'Event Training',          bg: '#00B050', fg: '#fff' },
    { name: 'Event Competition Days',  bg: '#FF0000', fg: '#fff' },
    { name: 'Travel Days',             bg: '#FFFF00', fg: '#000' },
    { name: 'Training Camps',          bg: '#00B0F0', fg: '#000' },
    { name: 'Break',                   bg: '#BFBFBF', fg: '#000' },
    { name: 'Overnight',               bg: '#E0218A', fg: '#fff' },
    { name: 'SA/OWIA/NSWIS/VIS Awards & Inductions', bg: '#7030A0', fg: '#fff' },
    { name: 'Quarantine',              bg: '#C00000', fg: '#fff' },
    { name: 'Support Staff / Physio Coverage', bg: '#0070C0', fg: '#fff' },
  ],

  people: [
    { id: 'p1', full_name: 'Jakara Anthony', sport: 'Mogul Skiing',  role: 'Athlete', squad: 'Podium', home_base: 'Mt Buller, VIC' },
    { id: 'p2', full_name: 'Matt Graham',    sport: 'Mogul Skiing',  role: 'Athlete', squad: 'Podium', home_base: 'Gold Coast, QLD' },
    { id: 'p3', full_name: 'Cooper Woods',   sport: 'Mogul Skiing',  role: 'Athlete', squad: 'Development', home_base: 'Mt Buller, VIC' },
    { id: 'p4', full_name: 'Danielle Scott', sport: 'Aerial Skiing', role: 'Athlete', squad: 'Podium', home_base: 'Mt Buller, VIC' },
    { id: 'p5', full_name: 'Laura Peel',     sport: 'Aerial Skiing', role: 'Athlete', squad: 'Podium', home_base: 'Canberra, ACT' },
    { id: 'p6', full_name: 'Scotty James',   sport: 'Park & Pipe',   role: 'Athlete', squad: 'Podium', home_base: 'Warrandyte, VIC' },
    { id: 'p7', full_name: 'Josie Baff',     sport: 'Park & Pipe',   role: 'Athlete', squad: 'Development', home_base: 'Jindabyne, NSW' },
    { id: 'p8', full_name: 'Ben Tudhope',    sport: 'Para Alpine',   role: 'Athlete', squad: 'Podium', home_base: 'Sydney, NSW' },
    { id: 'p9', full_name: 'Hamish Gould',   sport: 'Mogul Skiing',  role: 'Physiotherapist', squad: null, home_base: 'Melbourne, VIC' },
    { id: 'p10', full_name: 'Adam Lambert',  sport: 'Cross Country', role: 'Athlete', squad: 'Development', home_base: 'Jindabyne, NSW' },
  ],

  trips: [
    { id: 't1', name: 'Ruka World Cup tour', trip_type: 'Event Competition Days', sport: 'Mogul Skiing',  destination_city: 'Ruka', destination_country: 'Finland', start_date: '2026-11-27', end_date: '2026-12-03', status: 'confirmed', cost_flights: 31800, cost_accommodation: 11400, cost_ground: 2000, cost_other: 3000 },
    { id: 't2', name: 'Saas-Fee pre-season camp', trip_type: 'Training Camps', sport: 'Mogul Skiing', destination_city: 'Saas-Fee', destination_country: 'Switzerland', start_date: '2026-10-05', end_date: '2026-10-19', status: 'tentative', cost_flights: 14000, cost_accommodation: 6000, cost_ground: 1000, cost_other: 1000 },
    { id: 't3', name: 'Ruka Aerials World Cup', trip_type: 'Event Competition Days', sport: 'Aerial Skiing', destination_city: 'Ruka', destination_country: 'Finland', start_date: '2026-12-05', end_date: '2026-12-10', status: 'confirmed', cost_flights: 41000, cost_accommodation: 16000, cost_ground: 2000, cost_other: 2000 },
    { id: 't4', name: 'Deer Valley training block', trip_type: 'Training Camps', sport: 'Aerial Skiing', destination_city: 'Deer Valley', destination_country: 'USA', start_date: '2026-12-15', end_date: '2026-12-28', status: 'tentative', cost_flights: 22000, cost_accommodation: 7000, cost_ground: 1000, cost_other: 0 },
    { id: 't5', name: 'Secret Garden World Cup', trip_type: 'Event Competition Days', sport: 'Park & Pipe', destination_city: 'Zhangjiakou', destination_country: 'China', start_date: '2026-12-10', end_date: '2026-12-18', status: 'confirmed', cost_flights: 60000, cost_accommodation: 24000, cost_ground: 3000, cost_other: 2000 },
    { id: 't6', name: 'Cardrona camp', trip_type: 'Training Camps', sport: 'Park & Pipe', destination_city: 'Cardrona', destination_country: 'New Zealand', start_date: '2026-08-10', end_date: '2026-08-24', status: 'tentative', cost_flights: 9000, cost_accommodation: 4000, cost_ground: 1000, cost_other: 0 },
    { id: 't7', name: 'Pyeongchang World Cup', trip_type: 'Event Competition Days', sport: 'Para Alpine', destination_city: 'Jeongseon', destination_country: 'South Korea', start_date: '2027-01-12', end_date: '2027-01-20', status: 'confirmed', cost_flights: 22000, cost_accommodation: 7000, cost_ground: 1000, cost_other: 0 },
  ],

  // legs and travellers keyed by trip id
  trip_legs: {
    t1: [
      { kind: 'flight',        title: 'Sydney → Helsinki', detail: 'QF / AY 5012 · via Doha · 21h 30m', depart_local: 'SYD 14:20 AEDT', arrive_local: 'HEL 06:05 EET (+1d)', on_date: '2026-11-27' },
      { kind: 'flight',        title: 'Helsinki → Kuusamo', detail: 'AY 633 · domestic connection', depart_local: 'HEL 09:40', arrive_local: 'KAO 11:05 EET', on_date: '2026-11-28' },
      { kind: 'transfer',      title: 'Kuusamo airport → Ruka village', detail: 'Team coach · 35 min · skis & bags trailer', depart_local: '', arrive_local: '', on_date: '2026-11-28' },
      { kind: 'accommodation', title: 'Hotel Ruka Village · 5 nights', detail: 'Check-in 28 Nov, check-out 3 Dec · 4 twin, 2 single', depart_local: '', arrive_local: '', on_date: '2026-11-28' },
      { kind: 'flight',        title: 'Return · Kuusamo → Sydney', detail: 'M. Graham on separate later return (5 Dec)', depart_local: 'KAO 12:30', arrive_local: 'SYD (+1d)', on_date: '2026-12-03' },
    ],
  },

  trip_travellers: {
    t1: [
      { name: 'Matt Graham',    role_note: 'separate return' },
      { name: 'Jakara Anthony', role_note: '' },
      { name: 'Cooper Woods',   role_note: '' },
      { name: 'Hamish Gould',   role_note: 'arrives 27 Nov' },
    ],
    t3: [{ name: 'Danielle Scott', role_note: '' }, { name: 'Laura Peel', role_note: '' }],
    t5: [{ name: 'Scotty James', role_note: '' }, { name: 'Josie Baff', role_note: '' }],
    t7: [{ name: 'Ben Tudhope', role_note: '' }],
  },

  entries: [
    { person: 'Jakara Anthony', activity_type: 'Training Camps', start_date: '2026-06-15', end_date: '2026-06-28', location_city: 'Perisher', location_country: 'Australia', status: 'confirmed' },
    { person: 'Cooper Woods',   activity_type: 'Training Camps', start_date: '2026-06-15', end_date: '2026-06-28', location_city: 'Perisher', location_country: 'Australia', status: 'confirmed' },
    { person: 'Ben Tudhope',    activity_type: 'Event Training', start_date: '2026-06-18', end_date: '2026-06-26', location_city: 'Thredbo', location_country: 'Australia', status: 'confirmed' },
    { person: 'Scotty James',   activity_type: 'Break',         start_date: '2026-06-10', end_date: '2026-06-20', location_city: 'Home', location_country: 'Australia', status: 'confirmed' },
    { person: 'Matt Graham',    activity_type: 'Travel Days',   start_date: '2026-06-22', end_date: '2026-06-23', location_city: 'Sydney → Saas-Fee', location_country: 'Switzerland', status: 'tentative' },
    { person: 'Danielle Scott', activity_type: 'Training Camps', start_date: '2026-06-24', end_date: '2026-07-03', location_city: 'Falls Creek', location_country: 'Australia', status: 'tentative' },
    { person: 'Jakara Anthony', activity_type: 'Travel Days',    start_date: '2026-11-27', end_date: '2026-11-28', location_city: 'Ruka', location_country: 'Finland', status: 'confirmed' },
    { person: 'Jakara Anthony', activity_type: 'Event Competition Days', start_date: '2026-11-29', end_date: '2026-12-02', location_city: 'Ruka', location_country: 'Finland', status: 'confirmed' },
    { person: 'Matt Graham',    activity_type: 'Event Competition Days', start_date: '2026-11-29', end_date: '2026-12-02', location_city: 'Ruka', location_country: 'Finland', status: 'tentative' },
    { person: 'Danielle Scott', activity_type: 'Event Competition Days', start_date: '2026-12-06', end_date: '2026-12-09', location_city: 'Ruka', location_country: 'Finland', status: 'confirmed' },
    { person: 'Scotty James',   activity_type: 'Training Camps', start_date: '2026-08-12', end_date: '2026-08-22', location_city: 'Cardrona', location_country: 'New Zealand', status: 'tentative' },
  ],
};
