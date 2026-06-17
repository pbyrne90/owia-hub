// View renderers. Each renders into the #view container.

const OWIA_VIEWS = (function () {
  const D = OWIA_DATA;

  // ── helpers ─────────────────────────────────────────────────────────────────
  const mount = () => document.getElementById('view');
  function esc(s){ return (s==null?'':String(s)).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
  function money(n){ return 'A$' + Math.round(Number(n)||0).toLocaleString('en-AU'); }
  function d(s){ if(!s) return ''; const dt=new Date(s+'T12:00:00'); return dt.toLocaleDateString('en-AU',{day:'numeric',month:'short',year:'numeric'}); }
  function range(a,b){ return a===b ? d(a) : d(a)+' – '+d(b); }
  function statusPill(st){
    const map={confirmed:['Confirmed','ok'],tentative:['Tentative','warn'],cancelled:['Cancelled','muted']};
    const [t,c]=map[st]||['',''];
    return `<span class="pill ${c}">${t}</span>`;
  }
  function title(t){ return `<h2 class="view-title">${esc(t)}</h2>`; }

  // ── Dashboard ─────────────────────────────────────────────────────────────────
  async function dashboard(){
    const el=mount();
    const [trips,people]=await Promise.all([D.listTrips(),D.listPeople()]);
    const byName={}; people.forEach(p=>byName[p.full_name]=p);
    const confirmed=trips.filter(t=>t.status==='confirmed').length;
    const tentative=trips.filter(t=>t.status==='tentative').length;
    const gaps=trips.filter(t=>{
      if(t.trip_type!=='Event Competition Days') return false;
      const trs=(window.OWIA_SAMPLE&&window.OWIA_SAMPLE.trip_travellers[t.id])||[];
      const hasPhysio=trs.some(x=>(byName[x.name]||{}).role && byName[x.name].role.indexOf('Physio')>=0);
      return !hasPhysio;
    }).length;
    const upcoming=trips.slice().sort((a,b)=>(a.start_date||'').localeCompare(b.start_date||'')).slice(0,5);
    el.innerHTML = title('Dashboard') + `
      <div class="kpis">
        <div class="mc"><div class="lab">People</div><div class="num">${people.length}</div></div>
        <div class="mc"><div class="lab">Trips confirmed</div><div class="num">${confirmed}</div></div>
        <div class="mc"><div class="lab">Trips tentative</div><div class="num">${tentative}</div></div>
        <div class="mc"><div class="lab">Coverage gaps</div><div class="num ${gaps?'danger':''}">${gaps}</div></div>
      </div>
      <div class="panel">
        <p class="ph">Upcoming trips</p>
        ${upcoming.map(t=>`<div class="row-line">
          <span class="grow">${esc(t.name)} <span class="muted">· ${esc(t.sport||'')}</span></span>
          <span class="muted">${range(t.start_date,t.end_date)}</span>
          ${statusPill(t.status)}
        </div>`).join('')||'<p class="muted">No trips yet.</p>'}
      </div>`;
  }

  // ── Travel ──────────────────────────────────────────────────────────────────
  async function travel(){
    const el=mount();
    const trips=await D.listTrips();
    el.innerHTML = title('Travel & logistics') + `
      <div class="panel">
        ${trips.map(t=>`<div class="row-line clickable" onclick="OWIA_VIEWS.openTrip('${t.id}')">
          <i class="muted">›</i>
          <span class="grow"><strong>${esc(t.name)}</strong>
            <span class="muted">· ${esc(t.destination_city||'')}${t.destination_country?', '+esc(t.destination_country):''}</span></span>
          <span class="muted">${range(t.start_date,t.end_date)}</span>
          <span class="muted">${money(t.total_cost!=null?t.total_cost:(t.cost_flights+t.cost_accommodation+t.cost_ground+t.cost_other))}</span>
          ${statusPill(t.status)}
        </div>`).join('')}
      </div>`;
  }

  async function openTrip(id){
    const el=mount();
    const {trip,legs,travellers}=await D.getTrip(id);
    if(!trip){ el.innerHTML='<p class="muted">Trip not found.</p>'; return; }
    const people=await D.listPeople();
    const byName={}; people.forEach(p=>byName[p.full_name]=p);
    const hasPhysio=travellers.some(x=>(byName[x.name]||{}).role && byName[x.name].role.indexOf('Physio')>=0);
    const total=trip.total_cost!=null?trip.total_cost:(trip.cost_flights+trip.cost_accommodation+trip.cost_ground+trip.cost_other);
    const legIcon={flight:'✈',transfer:'⛟',accommodation:'⌂',other:'•'};
    el.innerHTML = `
      <button class="link-back" onclick="OWIA_VIEWS.travel()">‹ All trips</button>
      <div class="panel">
        <div class="trip-head">
          <span class="trip-name">${esc(trip.name)}</span>${statusPill(trip.status)}
        </div>
        <div class="chips">
          <span class="chip">${range(trip.start_date,trip.end_date)}</span>
          <span class="chip">${esc(trip.destination_city||'')}${trip.destination_country?', '+esc(trip.destination_country):''}</span>
          <span class="chip">${esc(trip.sport||'')}</span>
          <span class="chip">${money(total)}</span>
          <span class="pill ${hasPhysio?'ok':'danger'}">${hasPhysio?'Physio covered':'No physio'}</span>
        </div>
      </div>
      <div class="panel">
        <p class="ph">Itinerary</p>
        ${legs.length?legs.map(l=>`<div class="leg">
          <span class="leg-ic">${legIcon[l.kind]||'•'}</span>
          <span class="grow"><div>${esc(l.title)}</div><div class="muted small">${esc(l.detail||'')}${l.depart_local?(' · '+esc(l.depart_local)+(l.arrive_local?' → '+esc(l.arrive_local):'')):''}</div></span>
        </div>`).join(''):'<p class="muted">No itinerary added yet.</p>'}
      </div>
      <div class="panel">
        <p class="ph">Travelling party · ${travellers.length}</p>
        ${travellers.map(t=>`<div class="row-line">
          <span class="grow">${esc(t.name)} <span class="muted small">· ${esc((byName[t.name]||{}).role||'')}</span></span>
          ${t.role_note?`<span class="pill warn">${esc(t.role_note)}</span>`:''}
        </div>`).join('')||'<p class="muted">No travellers added yet.</p>'}
      </div>
      <div class="panel">
        <p class="ph">Cost</p>
        <div class="kpis">
          <div class="mc"><div class="lab">Flights</div><div class="num small">${money(trip.cost_flights)}</div></div>
          <div class="mc"><div class="lab">Accommodation</div><div class="num small">${money(trip.cost_accommodation)}</div></div>
          <div class="mc"><div class="lab">Ground</div><div class="num small">${money(trip.cost_ground)}</div></div>
          <div class="mc"><div class="lab">Other</div><div class="num small">${money(trip.cost_other)}</div></div>
          <div class="mc info"><div class="lab">Total</div><div class="num small">${money(total)}</div></div>
        </div>
      </div>`;
  }

  // ── Budget ──────────────────────────────────────────────────────────────────
  async function budget(){
    const el=mount();
    const rows=await D.budgetBySport();
    const tot=rows.reduce((a,r)=>({al:a.al+r.allocated,sp:a.sp+r.spent,cm:a.cm+r.committed}),{al:0,sp:0,cm:0});
    el.innerHTML = title('Travel budget') + `
      <div class="kpis">
        <div class="mc"><div class="lab">Allocated</div><div class="num small">${money(tot.al)}</div></div>
        <div class="mc"><div class="lab">Spent</div><div class="num small">${money(tot.sp)}</div></div>
        <div class="mc"><div class="lab">Committed</div><div class="num small">${money(tot.cm)}</div></div>
        <div class="mc"><div class="lab">Remaining</div><div class="num small">${money(tot.al-tot.sp-tot.cm)}</div></div>
      </div>
      <div class="legend">
        <span><span class="sw" style="background:#185FA5"></span>Spent</span>
        <span><span class="sw" style="background:#85B7EB"></span>Committed</span>
        <span><span class="sw" style="background:#E24B4A"></span>Over budget</span>
      </div>
      <div class="panel">
      ${rows.map(r=>{
        const sp=r.allocated?Math.min(100,r.spent/r.allocated*100):0;
        const cm=r.allocated?r.committed/r.allocated*100:0;
        const over=(r.spent+r.committed)>r.allocated && r.allocated>0;
        const cmColor=over?'#E24B4A':'#85B7EB';
        const badge=over?'<span class="pill danger">over budget</span>':(r.used>=80?'<span class="pill warn">near cap</span>':'<span class="pill muted">on track</span>');
        return `<div class="srow">
          <div class="stop"><span class="snm">${esc(r.sport)}</span><span class="muted small">${r.used}% used</span>${badge}</div>
          <div class="track">
            <div class="seg" style="left:0;width:${sp}%;background:#185FA5"></div>
            <div class="seg" style="left:${sp}%;width:${cm}%;background:${cmColor}"></div>
          </div>
          <div class="figs"><span>Allocated ${money(r.allocated)}</span><span style="color:#3a8">Spent ${money(r.spent)}</span><span>Committed ${money(r.committed)}</span><span class="${over?'over':''}">${over?('Over by '+money(r.spent+r.committed-r.allocated)):('Remaining '+money(r.remaining))}</span></div>
        </div>`;
      }).join('')}
      </div>`;
  }

  // ── Roster ──────────────────────────────────────────────────────────────────
  async function roster(){
    const el=mount();
    const people=await D.listPeople();
    const groups={};
    people.forEach(p=>{ (groups[p.sport||'—']=groups[p.sport||'—']||[]).push(p); });
    el.innerHTML = title('Roster') +
      Object.keys(groups).map(sport=>`<div class="panel">
        <p class="ph">${esc(sport)} <span class="muted small">· ${groups[sport].length}</span></p>
        ${groups[sport].map(p=>`<div class="row-line">
          <span class="avatar">${esc((p.full_name||'').split(' ').map(w=>w[0]).join('').slice(0,2))}</span>
          <span class="grow">${esc(p.full_name)} <span class="muted small">· ${esc(p.role)}</span></span>
          ${p.squad?`<span class="pill muted">${esc(p.squad)}</span>`:''}
          <span class="muted small">${esc(p.home_base||'')}</span>
        </div>`).join('')}
      </div>`).join('');
  }

  // ── Reporting ─────────────────────────────────────────────────────────────────
  async function reporting(){
    const el=mount();
    const rows=await D.budgetBySport();
    const max=Math.max(1,...rows.map(r=>r.spent+r.committed));
    el.innerHTML = title('Reporting') + `
      <div class="panel">
        <p class="ph">Travel spend by sport (spent + committed)</p>
        ${rows.map(r=>`<div class="brow">
          <span class="bn">${esc(r.sport)}</span>
          <div class="btrack"><div class="bfill" style="width:${Math.round((r.spent+r.committed)/max*100)}%"></div></div>
          <span class="bv">${money(r.spent+r.committed)}</span>
        </div>`).join('')}
      </div>
      <p class="muted small">More reports (travel days per athlete, coverage gaps) land as the schedule data is migrated.</p>`;
  }

  return { dashboard, travel, openTrip, budget, roster, reporting };
})();
