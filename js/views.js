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
  function ds(s){ if(!s) return ''; const dt=new Date(s+'T12:00:00'); return dt.toLocaleDateString('en-AU',{day:'numeric',month:'short'}); }
  const ISO={Australia:'AU','New Zealand':'NZ',Finland:'FI',Switzerland:'CH',USA:'US',China:'CN','South Korea':'KR',France:'FR',Austria:'AT',Sweden:'SE',Italy:'IT',Canada:'CA',Japan:'JP',Kazakhstan:'KZ',Chile:'CL'};
  function isoOf(c){ return c ? (ISO[c] || c.slice(0,2).toUpperCase()) : ''; }
  const today0 = () => { const t=new Date(); t.setHours(0,0,0,0); return t; };
  function asDate(s){ return new Date(s+'T00:00:00'); }
  const ROLES=['Athlete','Head Coach','Coach','Assistant Coach','Guide','Physiotherapist','S&C','Performance Manager','Medical','Nutrition','Sport Psychologist','High Performance Director','Sport Services'];
  function showModal(html){ document.getElementById('modal-root').innerHTML=`<div class="modal-overlay" onclick="OWIA_VIEWS.closeModal(event)"><div class="modal" onclick="event.stopPropagation()">${html}</div></div>`; }
  function closeModal(ev){ if(ev && ev.target!==ev.currentTarget) return; document.getElementById('modal-root').innerHTML=''; }
  const SPORT_ICONS={
    'Aerial Skiing':'<path d="M3 20l5-5"/><path d="M8 15q5-8 11-3" stroke-dasharray="2 2.5"/><circle cx="17" cy="7" r="1.7" fill="currentColor" stroke="none"/><path d="M16 9l2 3"/>',
    'Mogul Skiing':'<circle cx="13" cy="5" r="1.7" fill="currentColor" stroke="none"/><path d="M13 7l-2 4 3 2"/><path d="M3 19q3-3 6 0t6 0 6 0"/>',
    'Snowboard Cross':'<circle cx="9" cy="5" r="1.6" fill="currentColor" stroke="none"/><path d="M9 7l-1 4 2 2"/><rect x="3" y="15.5" width="14" height="3" rx="1.5" transform="rotate(-14 10 17)"/><path d="M20 4v8"/><path d="M20 4h-3l1.4 1.5L17 7h3"/>',
    'Park & Pipe':'<path d="M5 6v8a5 5 0 0 0 5 5h4a5 5 0 0 0 5-5V6"/><circle cx="6.5" cy="5" r="1.4" fill="currentColor" stroke="none"/>',
    'Alpine':'<circle cx="9" cy="5" r="1.6" fill="currentColor" stroke="none"/><path d="M9 7l3 4-2 3"/><path d="M4 18l10-2"/><path d="M19 4v13"/><path d="M19 5h-3l1.4 1.5L16 8h3"/>',
    'Para Alpine':'<circle cx="10" cy="6" r="1.6" fill="currentColor" stroke="none"/><path d="M10 8v3h4"/><path d="M7 15l7-1"/><path d="M3 19l17-2"/>',
    'Cross Country':'<circle cx="12" cy="4.5" r="1.6" fill="currentColor" stroke="none"/><path d="M12 6l-2 5 3 2-1 4"/><path d="M7 9l2 11"/><path d="M17 8l-3 12"/><path d="M3 20h6"/><path d="M14 19h7"/>',
    'Ski Cross':'<circle cx="13" cy="5" r="1.6" fill="currentColor" stroke="none"/><path d="M13 7l2 4"/><path d="M3 17l13-3"/><path d="M4 19l13-3"/><path d="M20 4v8"/><path d="M20 4h-3l1.4 1.5L17 7h3"/>',
    'Para Snowboard':'<circle cx="12" cy="5" r="1.6" fill="currentColor" stroke="none"/><path d="M12 7l-1 4 2 2"/><rect x="4" y="16" width="16" height="3" rx="1.5"/>',
    'Individual Athletes':'<path d="M9 9L7 4"/><path d="M15 9l2-5"/><circle cx="12" cy="14" r="5"/><path d="M12 11.6l.9 1.8 2 .3-1.45 1.4.35 2L12 16.1l-1.8.9.35-2L9.1 13.7l2-.3z" fill="currentColor" stroke="none"/>',
    'Performance Support':'<path d="M6 3v6a4 4 0 0 0 8 0V3"/><path d="M10 13v2a4 4 0 0 0 8 0v-1"/><circle cx="18" cy="13" r="2"/>'
  };
  function sportIcon(name,size){ const inner=SPORT_ICONS[name]; size=size||14; if(!inner) return `<i class="ti ti-flag" style="font-size:${size}px"></i>`; return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`; }
  const SEASON=[{l:'Jun 26',y:2026,m:5},{l:'Jul 26',y:2026,m:6},{l:'Aug 26',y:2026,m:7},{l:'Sep 26',y:2026,m:8},{l:'Oct 26',y:2026,m:9},{l:'Nov 26',y:2026,m:10},{l:'Dec 26',y:2026,m:11},{l:'Jan 27',y:2027,m:0},{l:'Feb 27',y:2027,m:1},{l:'Mar 27',y:2027,m:2}];
  function dominantInMonth(entries,y,m){
    const mStart=new Date(y,m,1), mEnd=new Date(y,m+1,0);
    let best=null,bestDays=0;
    entries.forEach(e=>{
      const s=asDate(e.start_date), en=asDate(e.end_date);
      if(en<mStart||s>mEnd) return;
      const ovS=s<mStart?mStart:s, ovE=en>mEnd?mEnd:en;
      const days=Math.round((ovE-ovS)/86400000)+1;
      if(days>bestDays){ bestDays=days; best=e; }
    });
    return best;
  }

  // ── Dashboard ─────────────────────────────────────────────────────────────────
  async function dashboard(){
    const el=mount();
    const [entries,acts]=await Promise.all([D.listEntries(),D.listActivityTypes()]);
    const color={}; acts.forEach(a=>color[a.name]=a.bg);
    const today=today0();
    const in14=new Date(today); in14.setDate(in14.getDate()+14);

    const active=entries.filter(e=>asDate(e.start_date)<=today && today<=asDate(e.end_date) && e.activity_type!=='Break');
    const competing=active.filter(e=>e.activity_type==='Event Competition Days');
    const camp=active.filter(e=>e.activity_type==='Training Camps');
    const physio=active.filter(e=>e.activity_type==='Support Staff / Physio Coverage');
    const futures=entries.filter(e=>asDate(e.start_date)>today).sort((a,b)=>a.start_date.localeCompare(b.start_date));
    const upcoming=futures.filter(e=>asDate(e.start_date)<=in14);
    const nextOf=(arr)=> arr.length ? ('first '+ds(arr[0].start_date)) : '—';

    // group active by country
    const byCountry={}; active.forEach(e=>{ const c=e.location_country||'—'; (byCountry[c]=byCountry[c]||[]).push(e); });
    const countries=Object.keys(byCountry).sort((a,b)=>byCountry[b].length-byCountry[a].length);

    const banner = futures.length
      ? `<div class="banner"><span class="banner-key">Next up:</span> ${esc(futures[0].activity_type)} · ${esc(futures[0].person)} · ${esc(futures[0].location_city||'')} on ${ds(futures[0].start_date)}.</div>`
      : '';

    el.innerHTML = title('Dashboard') + banner + `
      <div class="kpis">
        <div class="mc"><div class="lab"><i class="ti ti-user"></i>People away</div><div class="num">${active.length}</div><div class="kpi-sub">${active.length?'right now':nextOf(futures)}</div></div>
        <div class="mc"><div class="lab"><i class="ti ti-medal"></i>Competing</div><div class="num">${competing.length}</div><div class="kpi-sub">${competing.length?'today':nextOf(entries.filter(e=>asDate(e.start_date)>today&&e.activity_type==='Event Competition Days').sort((a,b)=>a.start_date.localeCompare(b.start_date)))}</div></div>
        <div class="mc"><div class="lab"><i class="ti ti-tent"></i>In training camp</div><div class="num">${camp.length}</div><div class="kpi-sub">${camp.length?'today':nextOf(entries.filter(e=>asDate(e.start_date)>today&&e.activity_type==='Training Camps').sort((a,b)=>a.start_date.localeCompare(b.start_date)))}</div></div>
        <div class="mc"><div class="lab"><i class="ti ti-stethoscope"></i>Physio coverage</div><div class="num">${physio.length}</div><div class="kpi-sub">${physio.length?'active':'—'}</div></div>
      </div>
      <div class="two-col">
        <div class="panel">
          <p class="ph"><i class="ti ti-map-pin"></i>Currently away — by country</p>
          ${countries.length ? countries.map(c=>`<div class="row-line">
            <span class="iso">${esc(isoOf(c))}</span>
            <span class="grow">${esc(c)}</span>
            <span class="pill muted">${byCountry[c].length}</span>
          </div>`).join('') : '<div class="empty">No one away today.</div>'}
        </div>
        <div class="panel">
          <p class="ph"><i class="ti ti-calendar-clock"></i>Next 14 days</p>
          ${upcoming.length ? upcoming.map(e=>`<div class="row-line">
            <span class="dot" style="background:${color[e.activity_type]||'#888'}"></span>
            <span class="muted small" style="min-width:46px">${ds(e.start_date)}</span>
            <span class="grow">${esc(e.activity_type)} <span class="muted small">· ${esc(e.person)}</span></span>
            ${e.status==='tentative'?'<span class="tent">tentative</span>':''}
            <span class="iso">${esc(isoOf(e.location_country))}</span>
          </div>`).join('') : '<div class="empty">Nothing in the next 14 days.</div>'}
        </div>
      </div>`;
  }

  // ── Travel ──────────────────────────────────────────────────────────────────
  async function travel(){
    const el=mount();
    const trips=await D.listTrips();
    const head=`<div class="view-head"><h2 class="view-title">Travel & logistics</h2>
      <button class="btn-add" onclick="OWIA_VIEWS.tripForm()"><i class="ti ti-plus"></i>Add trip</button></div>`;
    if(!trips.length){ el.innerHTML=head+'<div class="panel"><div class="empty">No trips yet. Click “Add trip” to create one.</div></div>'; return; }
    el.innerHTML = head + `
      <div class="panel">
        ${trips.map(t=>`<div class="row-line clickable" onclick="OWIA_VIEWS.openTrip('${t.id}')">
          <i class="ti ti-plane muted"></i>
          <span class="grow"><strong>${esc(t.name)}</strong>
            <span class="muted small">· ${esc(t.destination_city||'')}${t.destination_country?', '+esc(t.destination_country):''}</span></span>
          <span class="muted small">${range(t.start_date,t.end_date)}</span>
          <span class="muted small">${money(t.total_cost!=null?t.total_cost:(t.cost_flights+t.cost_accommodation+t.cost_ground+t.cost_other))}</span>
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
    const legIcon={flight:'plane',transfer:'bus',accommodation:'bed',other:'point'};
    el.innerHTML = `
      <button class="link-back" onclick="OWIA_VIEWS.travel()">‹ All trips</button>
      <div class="panel">
        <div class="trip-head">
          <span class="trip-name">${esc(trip.name)}</span>${statusPill(trip.status)}
          <button class="btn-add" style="margin-left:auto" onclick="OWIA_VIEWS.tripForm('${trip.id}')"><i class="ti ti-edit"></i>Edit</button>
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
        <p class="ph"><i class="ti ti-route"></i>Itinerary<button class="btn-add" style="margin-left:auto" onclick="OWIA_VIEWS.legForm('${trip.id}')"><i class="ti ti-plus"></i>Add leg</button></p>
        ${legs.length?legs.map(l=>`<div class="leg">
          <span class="leg-ic"><i class="ti ti-${legIcon[l.kind]||'point'}"></i></span>
          <span class="grow"><div>${esc(l.title)}</div><div class="muted small">${esc(l.detail||'')}${l.depart_local?(' · '+esc(l.depart_local)+(l.arrive_local?' → '+esc(l.arrive_local):'')):''}</div></span>
          <span class="lact"><i class="ti ti-pencil" title="Edit" onclick="OWIA_VIEWS.legForm('${trip.id}','${l.id}')"></i><i class="ti ti-trash" title="Delete" onclick="OWIA_VIEWS.removeLeg('${trip.id}','${l.id}')"></i></span>
        </div>`).join(''):'<p class="muted">No itinerary added yet — click “Add leg”.</p>'}
      </div>
      <div class="panel">
        <p class="ph"><i class="ti ti-users"></i>Travelling party · ${travellers.length}</p>
        ${travellers.map(t=>`<div class="row-line">
          <span class="grow">${esc(t.name)} <span class="muted small">· ${esc((byName[t.name]||{}).role||'')}</span></span>
          ${t.role_note?`<span class="pill warn">${esc(t.role_note)}</span>`:''}
        </div>`).join('')||'<p class="muted">No travellers added yet.</p>'}
      </div>
      <div class="panel">
        <p class="ph"><i class="ti ti-coin"></i>Cost</p>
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
    const over=rows.filter(r=>r.allocated>0 && (r.spent+r.committed)>r.allocated);
    const near=rows.filter(r=>r.allocated>0 && r.used>=80 && (r.spent+r.committed)<=r.allocated);
    let alert='';
    if(over.length||near.length){
      const parts=[];
      over.forEach(r=>parts.push(`<strong>${esc(r.sport)}</strong> is over budget by ${money(r.spent+r.committed-r.allocated)}`));
      near.forEach(r=>parts.push(`${esc(r.sport)} is at ${r.used}%`));
      alert=`<div class="alert">${parts.join('. ')}.</div>`;
    }
    el.innerHTML = title('Travel budget') + `
      <div class="kpis">
        <div class="mc"><div class="lab"><i class="ti ti-wallet"></i>Allocated</div><div class="num small">${money(tot.al)}</div></div>
        <div class="mc"><div class="lab"><i class="ti ti-circle-check"></i>Spent</div><div class="num small">${money(tot.sp)}</div></div>
        <div class="mc"><div class="lab"><i class="ti ti-hourglass"></i>Committed</div><div class="num small">${money(tot.cm)}</div></div>
        <div class="mc"><div class="lab"><i class="ti ti-pig-money"></i>Remaining</div><div class="num small">${money(tot.al-tot.sp-tot.cm)}</div></div>
      </div>
      ${alert}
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
    const [people,sports]=await Promise.all([D.listPeople(),D.listSports()]);
    const sc={}; sports.forEach(s=>sc[s.name]=s.color);
    const order=sports.map(s=>s.name);
    const groups={};
    people.forEach(p=>{ const k=p.sport||'Unassigned'; (groups[k]=groups[k]||[]).push(p); });
    const keys=[...order.filter(k=>groups[k]), ...Object.keys(groups).filter(k=>!order.includes(k))];
    const head=`<div class="view-head"><h2 class="view-title">Roster</h2>
      <button class="btn-add" onclick="OWIA_VIEWS.personForm()"><i class="ti ti-plus"></i>Add athlete / staff</button></div>`;
    if(!people.length){
      el.innerHTML=head+'<div class="panel"><div class="empty">No people yet. Click “Add athlete / staff” to create the first one.</div></div>';
      return;
    }
    el.innerHTML = head + keys.map(sport=>`<div class="panel">
        <p class="ph"><span class="sport-badge" style="background:${sc[sport]||'#888'};color:#fff">${sportIcon(sport,14)}</span>${esc(sport)} <span class="muted small">· ${groups[sport].length}</span></p>
        ${groups[sport].slice().sort((a,b)=>a.full_name.localeCompare(b.full_name)).map(p=>`<div class="row-line clickable" onclick="OWIA_VIEWS.personForm('${p.id}')">
          <span class="avatar">${esc((p.full_name||'').split(' ').map(w=>w[0]).join('').slice(0,2))}</span>
          <span class="grow">${esc(p.full_name)} <span class="muted small">· ${esc(p.role)}</span></span>
          ${p.squad?`<span class="pill muted">${esc(p.squad)}</span>`:''}
          <span class="muted small">${esc(p.home_base||'')}</span>
          <i class="ti ti-edit muted"></i>
        </div>`).join('')}
      </div>`).join('');
  }

  async function personForm(id){
    const [sports,people]=await Promise.all([D.listSports(), id?D.listPeople():Promise.resolve([])]);
    const p = id ? (people.find(x=>x.id===id)||{}) : {};
    const roleList=(p.role && !ROLES.includes(p.role))?[p.role].concat(ROLES):ROLES;
    const roleOpts=roleList.map(r=>`<option ${p.role===r?'selected':''}>${esc(r)}</option>`).join('');
    const sportOpts=`<option value="">— sport —</option>`+sports.map(s=>`<option ${p.sport===s.name?'selected':''}>${esc(s.name)}</option>`).join('');
    showModal(`
      <div class="modal-head"><h3>${id?'Edit person':'Add athlete / staff'}</h3><button onclick="OWIA_VIEWS.closeModal()" aria-label="Close">×</button></div>
      <label>Full name</label><input id="pf-name" value="${esc(p.full_name||'')}">
      <label>Role</label><select id="pf-role">${roleOpts}</select>
      <label>Sport</label><select id="pf-sport">${sportOpts}</select>
      <label>Squad (optional)</label><input id="pf-squad" value="${esc(p.squad||'')}" placeholder="e.g. Podium">
      <label>Home base (optional)</label><input id="pf-home" value="${esc(p.home_base||'')}" placeholder="e.g. Mt Buller, VIC">
      <div id="pf-err" class="error"></div>
      <div class="modal-actions">
        ${id?`<button class="btn-danger-sm" onclick="OWIA_VIEWS.removePerson('${id}')">Delete</button>`:''}
        <button class="ghost" onclick="OWIA_VIEWS.closeModal()">Cancel</button>
        <button class="btn-primary-sm" onclick="OWIA_VIEWS.submitPerson('${id||''}')">Save</button>
      </div>`);
  }

  async function submitPerson(id){
    const full_name=document.getElementById('pf-name').value.trim();
    const err=document.getElementById('pf-err');
    if(!full_name){ err.textContent='Please enter a name.'; err.style.display='block'; return; }
    const e=await D.savePerson({ id:id||undefined, full_name,
      role:document.getElementById('pf-role').value,
      sport:document.getElementById('pf-sport').value,
      squad:document.getElementById('pf-squad').value.trim(),
      home_base:document.getElementById('pf-home').value.trim() });
    if(e){ err.textContent='Could not save: '+(e.message||e); err.style.display='block'; return; }
    closeModal(); roster();
  }

  async function removePerson(id){
    if(!confirm('Remove this person? This cannot be undone.')) return;
    const e=await D.deletePerson(id);
    if(e){ alert('Could not delete: '+(e.message||e)); return; }
    closeModal(); roster();
  }

  async function tripForm(id){
    const [sports,acts,people,detail]=await Promise.all([
      D.listSports(), D.listActivityTypes(), D.listPeople(),
      id ? D.getTrip(id) : Promise.resolve({trip:{},travellers:[]})
    ]);
    const t=detail.trip||{};
    const travIds=new Set((detail.travellers||[]).map(x=>x.id));
    const typeOpts=acts.map(a=>`<option ${t.trip_type===a.name?'selected':''}>${esc(a.name)}</option>`).join('');
    const sportOpts=`<option value="">— sport —</option>`+sports.map(s=>`<option ${t.sport===s.name?'selected':''}>${esc(s.name)}</option>`).join('');
    const statusOpts=['tentative','confirmed','cancelled'].map(s=>`<option value="${s}" ${(t.status||'tentative')===s?'selected':''}>${s}</option>`).join('');
    const boxes=people.map(p=>`<label class="chk"><input type="checkbox" class="tf-trav" value="${p.id}" ${travIds.has(p.id)?'checked':''}>${esc(p.full_name)} <span class="muted small">· ${esc(p.sport||'')}</span></label>`).join('');
    showModal(`
      <div class="modal-head"><h3>${id?'Edit trip':'Add trip'}</h3><button onclick="OWIA_VIEWS.closeModal()" aria-label="Close">×</button></div>
      <label>Trip name</label><input id="tf-name" value="${esc(t.name||'')}" placeholder="e.g. Ruka World Cup tour">
      <div class="form-2">
        <div><label>Type</label><select id="tf-type">${typeOpts}</select></div>
        <div><label>Sport</label><select id="tf-sport">${sportOpts}</select></div>
      </div>
      <div class="form-2">
        <div><label>Destination city</label><input id="tf-city" value="${esc(t.destination_city||'')}"></div>
        <div><label>Country</label><input id="tf-country" value="${esc(t.destination_country||'')}"></div>
      </div>
      <div class="form-2">
        <div><label>Start date</label><input id="tf-start" type="date" value="${esc(t.start_date||'')}"></div>
        <div><label>End date</label><input id="tf-end" type="date" value="${esc(t.end_date||'')}"></div>
      </div>
      <label>Status</label><select id="tf-status">${statusOpts}</select>
      <label>Costs (A$)</label>
      <div class="form-4">
        <div><span class="cost-lbl">Flights</span><input id="tf-cf" type="number" min="0" value="${t.cost_flights||0}"></div>
        <div><span class="cost-lbl">Accom.</span><input id="tf-ca" type="number" min="0" value="${t.cost_accommodation||0}"></div>
        <div><span class="cost-lbl">Ground</span><input id="tf-cg" type="number" min="0" value="${t.cost_ground||0}"></div>
        <div><span class="cost-lbl">Other</span><input id="tf-co" type="number" min="0" value="${t.cost_other||0}"></div>
      </div>
      <label>Travelling party</label>
      <div class="chk-list">${boxes||'<span class="muted small">No people yet — add roster first.</span>'}</div>
      <label>Notes</label><textarea id="tf-notes" rows="2">${esc(t.notes||'')}</textarea>
      <div id="tf-err" class="error"></div>
      <div class="modal-actions">
        ${id?`<button class="btn-danger-sm" onclick="OWIA_VIEWS.removeTrip('${id}')">Delete</button>`:''}
        <button class="ghost" onclick="OWIA_VIEWS.closeModal()">Cancel</button>
        <button class="btn-primary-sm" onclick="OWIA_VIEWS.submitTrip('${id||''}')">Save</button>
      </div>`);
  }

  async function submitTrip(id){
    const name=document.getElementById('tf-name').value.trim();
    const err=document.getElementById('tf-err');
    if(!name){ err.textContent='Please enter a trip name.'; err.style.display='block'; return; }
    const num=k=>Number(document.getElementById(k).value)||0;
    const travellerIds=Array.from(document.querySelectorAll('.tf-trav:checked')).map(c=>c.value);
    const e=await D.saveTrip({ id:id||undefined, name,
      trip_type:document.getElementById('tf-type').value,
      sport:document.getElementById('tf-sport').value,
      destination_city:document.getElementById('tf-city').value.trim(),
      destination_country:document.getElementById('tf-country').value.trim(),
      start_date:document.getElementById('tf-start').value||null,
      end_date:document.getElementById('tf-end').value||null,
      status:document.getElementById('tf-status').value,
      cost_flights:num('tf-cf'), cost_accommodation:num('tf-ca'), cost_ground:num('tf-cg'), cost_other:num('tf-co'),
      notes:document.getElementById('tf-notes').value.trim(),
      travellerIds });
    if(e){ err.textContent='Could not save: '+(e.message||e); err.style.display='block'; return; }
    closeModal(); travel();
  }

  async function removeTrip(id){
    if(!confirm('Delete this trip? This cannot be undone.')) return;
    const e=await D.deleteTrip(id);
    if(e){ alert('Could not delete: '+(e.message||e)); return; }
    closeModal(); travel();
  }

  // ── Itinerary legs ───────────────────────────────────────────────────────────
  async function legForm(tripId, id){
    let leg={};
    if(id){ const d=await D.getTrip(tripId); leg=(d.legs||[]).find(x=>x.id===id)||{}; }
    const kindOpts=['flight','transfer','accommodation','other'].map(k=>`<option ${leg.kind===k?'selected':''}>${k}</option>`).join('');
    showModal(`
      <div class="modal-head"><h3>${id?'Edit leg':'Add itinerary leg'}</h3><button onclick="OWIA_VIEWS.closeModal()" aria-label="Close">×</button></div>
      <label>Type</label><select id="lf-kind">${kindOpts}</select>
      <label>Title</label><input id="lf-title" value="${esc(leg.title||'')}" placeholder="e.g. Sydney → Helsinki">
      <label>Detail</label><input id="lf-detail" value="${esc(leg.detail||'')}" placeholder="e.g. QF/AY 5012 · via Doha">
      <div class="form-2">
        <div><label>Depart</label><input id="lf-dep" value="${esc(leg.depart_local||'')}" placeholder="SYD 14:20 AEDT"></div>
        <div><label>Arrive</label><input id="lf-arr" value="${esc(leg.arrive_local||'')}" placeholder="HEL 06:05 (+1d)"></div>
      </div>
      <label>Date</label><input id="lf-date" type="date" value="${esc(leg.on_date||'')}">
      <div id="lf-err" class="error"></div>
      <div class="modal-actions">
        ${id?`<button class="btn-danger-sm" onclick="OWIA_VIEWS.removeLeg('${tripId}','${id}')">Delete</button>`:''}
        <button class="ghost" onclick="OWIA_VIEWS.closeModal()">Cancel</button>
        <button class="btn-primary-sm" onclick="OWIA_VIEWS.submitLeg('${tripId}','${id||''}')">Save</button>
      </div>`);
  }
  async function submitLeg(tripId, id){
    const title=document.getElementById('lf-title').value.trim();
    const err=document.getElementById('lf-err');
    if(!title){ err.textContent='Please enter a title.'; err.style.display='block'; return; }
    let sort=0;
    if(!id){ const d=await D.getTrip(tripId); sort=(d.legs||[]).length; }
    const e=await D.saveLeg({ id:id||undefined, trip_id:tripId, kind:document.getElementById('lf-kind').value, title,
      detail:document.getElementById('lf-detail').value.trim(), depart_local:document.getElementById('lf-dep').value.trim(),
      arrive_local:document.getElementById('lf-arr').value.trim(), on_date:document.getElementById('lf-date').value||null, sort_order:sort });
    if(e){ err.textContent='Could not save: '+(e.message||e); err.style.display='block'; return; }
    closeModal(); openTrip(tripId);
  }
  async function removeLeg(tripId, id){
    if(!confirm('Delete this itinerary item?')) return;
    const e=await D.deleteLeg(id);
    if(e){ alert('Could not delete: '+(e.message||e)); return; }
    closeModal(); openTrip(tripId);
  }

  // ── Coverage planner ─────────────────────────────────────────────────────────
  async function coveragePlanner(){
    const el=mount();
    const rows=await D.coverage();
    const gaps=rows.reduce((a,r)=>a+(r.physio.length?0:1)+(r.snc.length?0:1)+(r.medical.length?0:1),0);
    const covered=rows.filter(r=>r.physio.length&&r.snc.length&&r.medical.length).length;
    const cell=(tid,names)=> names.length
      ? `<div class="cov-cell ok" onclick="OWIA_VIEWS.tripForm('${tid}')">${names.map(n=>`<span class="cov-name">${esc(n)}</span>`).join(', ')}</div>`
      : `<div class="cov-cell gap" onclick="OWIA_VIEWS.tripForm('${tid}')"><span class="cov-gap"><i class="ti ti-alert-triangle"></i>Assign</span></div>`;
    const head=`<div class="view-head"><h2 class="view-title">Coverage planner</h2></div>
      <div class="kpis" style="max-width:520px">
        <div class="mc"><div class="lab">Camps &amp; comps</div><div class="num">${rows.length}</div></div>
        <div class="mc"><div class="lab">Fully covered</div><div class="num">${covered}</div></div>
        <div class="mc"><div class="lab">Coverage gaps</div><div class="num ${gaps?'danger':''}">${gaps}</div></div>
      </div>`;
    if(!rows.length){ el.innerHTML=head+'<div class="panel"><div class="empty">No trips yet — add a trip first.</div></div>'; return; }
    const grid=`<div class="cov-grid">
      <div class="cov-row cov-h"><div class="cov-evt">Event</div><div class="cov-cell">Physio</div><div class="cov-cell">S&amp;C</div><div class="cov-cell">Medical</div></div>
      ${rows.map(r=>`<div class="cov-row">
        <div class="cov-evt"><div class="e1">${esc(r.trip.name)}</div><div class="e2">${esc(r.trip.sport||'')}${r.trip.start_date?' · '+ds(r.trip.start_date):''}</div></div>
        ${cell(r.trip.id,r.physio)}${cell(r.trip.id,r.snc)}${cell(r.trip.id,r.medical)}
      </div>`).join('')}
    </div>
    <div class="legend" style="margin-top:12px"><span><span class="sw" style="background:#9FE1CB"></span>Covered</span><span><span class="sw" style="background:#F7C1C1"></span>Gap — click to assign on the trip</span></div>`;
    el.innerHTML = head + grid;
  }

  // ── Whereabouts day grid (Excel-style: people × days, drag to add) ───────────
  let gridSport='', dgDrag=null, DGI={start:new Date(2026,4,1),days:365,dw:24,color:{}};
  function localISO(d){ return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
  function dgDate(idx){ const d=new Date(DGI.start); d.setDate(d.getDate()+idx); return localISO(d); }
  function dgIdx(clientX,left){ return Math.max(0,Math.min(DGI.days-1,Math.floor((clientX-left)/DGI.dw))); }
  async function seasonGrid(sport){
    if(sport!==undefined) gridSport=sport;
    const el=mount();
    const [people,entries,acts,sports]=await Promise.all([D.listPeople(),D.listEntries(),D.listActivityTypes(),D.listSports()]);
    const color={}; acts.forEach(a=>color[a.name]={bg:a.bg,fg:a.fg});
    const start=new Date(2026,4,1), end=new Date(2027,3,30);
    const days=Math.round((end-start)/86400000)+1, DW=24;
    DGI={start,days,dw:DW,color};
    const shown=gridSport?people.filter(p=>p.sport===gridSport):people;
    const sportOpts=`<option value="">All sports</option>`+sports.map(s=>`<option ${gridSport===s.name?'selected':''}>${esc(s.name)}</option>`).join('');
    const letters=['S','M','T','W','T','F','S'];
    let band='',nums='',lets='',i=0;
    while(i<days){ const d=new Date(start); d.setDate(d.getDate()+i); const m=d.getMonth(); let c=0; while(i+c<days){ const dd=new Date(start); dd.setDate(dd.getDate()+i+c); if(dd.getMonth()!==m)break; c++; } band+=`<div class="dg-m" style="width:${c*DW}px">${d.toLocaleString('en',{month:'long',year:'2-digit'})}</div>`; i+=c; }
    for(let k=0;k<days;k++){ const d=new Date(start); d.setDate(d.getDate()+k); const we=(d.getDay()===0||d.getDay()===6); nums+=`<div class="dg-h ${we?'we':''}" style="width:${DW}px">${d.getDate()}</div>`; lets+=`<div class="dg-h ${we?'we':''}" style="width:${DW}px">${letters[d.getDay()]}</div>`; }
    const gl=`linear-gradient(90deg, var(--line) 0 1px, transparent 1px ${DW}px)`, trackW=days*DW;
    const sportColors={}; sports.forEach(s=>sportColors[s.name]=s.color);
    const order=sports.map(s=>s.name);
    const groups={}; shown.forEach(p=>{ const k=p.sport||'Unassigned'; (groups[k]=groups[k]||[]).push(p); });
    const groupKeys=[...order.filter(k=>groups[k]), ...Object.keys(groups).filter(k=>!order.includes(k))];
    const personRow=p=>{
      const bars=entries.filter(e=>e.person_id===p.id).map(e=>{
        const s=Math.round((asDate(e.start_date)-start)/86400000), en=Math.round((asDate(e.end_date)-start)/86400000);
        if(en<0||s>days-1) return '';
        const cs=Math.max(0,s), ce=Math.min(days-1,en), col=color[e.activity_type]||{bg:'#ccc',fg:'#000'};
        return `<div class="dg-bar" style="left:${cs*DW}px;width:${(ce-cs+1)*DW-1}px;background:${col.bg};color:${col.fg}" title="${esc(e.activity_type)}${e.location_city?' · '+esc(e.location_city):''}" onmousedown="event.stopPropagation()" onclick="OWIA_VIEWS.entryForm('${e.id}')">${esc(e.location_city||'')}</div>`;
      }).join('');
      return `<div class="dg-r"><div class="dg-name" title="${esc(p.full_name)}">${esc(p.full_name)} <span class="muted small">· ${esc(p.role||'')}</span></div><div class="dg-track" style="width:${trackW}px;background-image:${gl};background-size:${DW}px 100%" onmousedown="OWIA_VIEWS.dgDown(event,'${p.id}')">${bars}</div></div>`;
    };
    const rows=groupKeys.map(sp=>{
      const hdr=`<div class="dg-r dg-grp"><div class="dg-gname"><span class="sport-badge" style="background:${sportColors[sp]||'#888'};color:#fff">${sportIcon(sp,13)}</span>${esc(sp)}<span class="muted small" style="margin-left:6px;font-weight:400">${groups[sp].length}</span></div><div class="dg-gband" style="width:${trackW}px"></div></div>`;
      return hdr+groups[sp].slice().sort((a,b)=>a.full_name.localeCompare(b.full_name)).map(personRow).join('');
    }).join('');
    el.innerHTML = `<div class="view-head"><h2 class="view-title">Whereabouts</h2><button class="btn-add" onclick="OWIA_VIEWS.entryForm()"><i class="ti ti-plus"></i>Add entry</button></div>
      <div class="grid-controls"><label class="inline-lbl">Sport</label><select class="inline-sel" onchange="OWIA_VIEWS.seasonGrid(this.value)">${sportOpts}</select>
      <span class="muted small">Drag across days to add · click a bar to edit</span></div>
      <div class="dg-wrap">
        <div class="dg-r"><div class="dg-corner"></div><div class="dg-band" style="width:${trackW}px">${band}</div></div>
        <div class="dg-r"><div class="dg-corner"></div><div class="dg-cells" style="width:${trackW}px">${nums}</div></div>
        <div class="dg-r"><div class="dg-corner"></div><div class="dg-cells" style="width:${trackW}px">${lets}</div></div>
        ${rows||'<div class="empty">No people yet — add the roster first.</div>'}
      </div>
      <div class="legend" style="margin-top:12px">${acts.map(a=>`<span><span class="sw" style="background:${a.bg}"></span>${esc(a.name)}</span>`).join('')}</div>`;
  }
  function dgDown(ev, personId){
    const track=ev.currentTarget, rect=track.getBoundingClientRect();
    const startIdx=dgIdx(ev.clientX,rect.left);
    const sel=document.createElement('div'); sel.className='dg-sel'; sel.style.left=(startIdx*DGI.dw)+'px'; sel.style.width=DGI.dw+'px';
    track.appendChild(sel);
    dgDrag={personId,startIdx,rect,sel,cur:startIdx};
    ev.preventDefault();
  }
  function dgMove(ev){
    if(!dgDrag) return;
    const cur=dgIdx(ev.clientX,dgDrag.rect.left); dgDrag.cur=cur;
    const a=Math.min(dgDrag.startIdx,cur), b=Math.max(dgDrag.startIdx,cur);
    dgDrag.sel.style.left=(a*DGI.dw)+'px'; dgDrag.sel.style.width=((b-a+1)*DGI.dw)+'px';
  }
  function dgUp(){
    if(!dgDrag) return;
    const a=Math.min(dgDrag.startIdx,dgDrag.cur), b=Math.max(dgDrag.startIdx,dgDrag.cur), pid=dgDrag.personId;
    if(dgDrag.sel&&dgDrag.sel.parentNode) dgDrag.sel.parentNode.removeChild(dgDrag.sel);
    dgDrag=null;
    entryForm(null,pid,dgDate(a),dgDate(b));
  }

  async function entryForm(id, prefillPerson, prefillStart, prefillEnd){
    const [people,acts]=await Promise.all([D.listPeople(),D.listActivityTypes()]);
    let e={};
    if(id){ const all=await D.listEntries(); e=all.find(x=>x.id===id)||{}; }
    const personSel=`<option value="">— person —</option>`+people.map(p=>`<option value="${p.id}" ${(e.person_id||prefillPerson)===p.id?'selected':''}>${esc(p.full_name)}</option>`).join('');
    const typeSel=acts.map(a=>`<option ${e.activity_type===a.name?'selected':''}>${esc(a.name)}</option>`).join('');
    const statusOpts=['confirmed','tentative','cancelled'].map(s=>`<option value="${s}" ${(e.status||'confirmed')===s?'selected':''}>${s}</option>`).join('');
    showModal(`
      <div class="modal-head"><h3>${id?'Edit entry':'Add schedule entry'}</h3><button onclick="OWIA_VIEWS.closeModal()" aria-label="Close">×</button></div>
      <label>Person</label><select id="ef-person">${personSel}</select>
      <label>Activity type</label><select id="ef-type">${typeSel}</select>
      <div class="form-2">
        <div><label>Start date</label><input id="ef-start" type="date" value="${esc(e.start_date||prefillStart||'')}"></div>
        <div><label>End date</label><input id="ef-end" type="date" value="${esc(e.end_date||prefillEnd||prefillStart||'')}"></div>
      </div>
      <div class="form-2">
        <div><label>Location city</label><input id="ef-city" value="${esc(e.location_city||'')}"></div>
        <div><label>Country</label><input id="ef-country" value="${esc(e.location_country||'')}"></div>
      </div>
      <label>Status</label><select id="ef-status">${statusOpts}</select>
      <label>Notes</label><textarea id="ef-notes" rows="2">${esc(e.notes||'')}</textarea>
      <div id="ef-err" class="error"></div>
      <div class="modal-actions">
        ${id?`<button class="btn-danger-sm" onclick="OWIA_VIEWS.removeEntry('${id}')">Delete</button>`:''}
        <button class="ghost" onclick="OWIA_VIEWS.closeModal()">Cancel</button>
        <button class="btn-primary-sm" onclick="OWIA_VIEWS.submitEntry('${id||''}')">Save</button>
      </div>`);
  }

  async function submitEntry(id){
    const err=document.getElementById('ef-err');
    const person_id=document.getElementById('ef-person').value;
    const start_date=document.getElementById('ef-start').value;
    const end_date=document.getElementById('ef-end').value||start_date;
    if(!person_id){ err.textContent='Please choose a person.'; err.style.display='block'; return; }
    if(!start_date){ err.textContent='Please set a start date.'; err.style.display='block'; return; }
    const e=await D.saveEntry({ id:id||undefined, person_id,
      activity_type:document.getElementById('ef-type').value, start_date, end_date,
      location_city:document.getElementById('ef-city').value.trim(),
      location_country:document.getElementById('ef-country').value.trim(),
      status:document.getElementById('ef-status').value,
      notes:document.getElementById('ef-notes').value.trim() });
    if(e){ err.textContent='Could not save: '+(e.message||e); err.style.display='block'; return; }
    closeModal(); seasonGrid();
  }

  async function removeEntry(id){
    if(!confirm('Delete this entry?')) return;
    const e=await D.deleteEntry(id);
    if(e){ alert('Could not delete: '+(e.message||e)); return; }
    closeModal(); seasonGrid();
  }

  // ── World map (live whereabouts on a chosen date) ────────────────────────────
  let mapObj=null;
  function geocode(city,country){
    const G=window.OWIA_GEO||{};
    const tk=[];
    if(city) tk.push(city.toLowerCase().trim());
    if(city&&country) tk.push((city+', '+country).toLowerCase().trim());
    if(country) tk.push(country.toLowerCase().trim());
    for(const k of tk){ if(G[k]) return G[k]; }
    return null;
  }
  async function worldMap(dateStr){
    const el=mount();
    const today=localISO(new Date());
    const date=dateStr||today;
    if(mapObj){ try{mapObj.remove();}catch(_){} mapObj=null; }
    el.innerHTML = `<div class="view-head"><h2 class="view-title">World map</h2></div>
      <div class="grid-controls"><label class="inline-lbl">On date</label>
        <input type="date" class="inline-sel" value="${date}" onchange="OWIA_VIEWS.worldMap(this.value)">
        <span class="muted small" id="map-count"></span></div>
      <div id="map" style="height:520px;border-radius:var(--radius);border:0.5px solid var(--line)"></div>
      <div id="map-unlocated"></div>`;
    if(!window.L){ document.getElementById('map').innerHTML='<div class="empty">Map library didn’t load (needs internet) — try again.</div>'; return; }
    mapObj=L.map('map',{worldCopyJump:true,scrollWheelZoom:false}).setView([25,15],2);
    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',{attribution:'© OpenStreetMap, © CARTO',maxZoom:10}).addTo(mapObj);
    const [entries,people]=await Promise.all([D.listEntries(),D.listPeople()]);
    const byId={}; people.forEach(p=>byId[p.id]=p);
    const active=entries.filter(e=>e.start_date<=date && date<=e.end_date && e.activity_type!=='Break');
    const groups={}; const unlocated=[];
    active.forEach(e=>{
      const nm=(byId[e.person_id]||{}).full_name||'';
      const g=geocode(e.location_city,e.location_country);
      if(!g){ unlocated.push({nm, loc:(e.location_city||'')+(e.location_country?', '+e.location_country:'')}); return; }
      const key=(e.location_city||'')+'|'+(e.location_country||'');
      (groups[key]=groups[key]||{lat:g[0],lng:g[1],city:e.location_city,country:e.location_country,people:[]}).people.push(nm);
    });
    const keys=Object.keys(groups);
    const cnt=document.getElementById('map-count'); if(cnt) cnt.textContent=`${active.length} away · ${keys.length} location${keys.length===1?'':'s'}`;
    const bounds=[];
    keys.forEach(k=>{
      const g=groups[k]; bounds.push([g.lat,g.lng]);
      L.circleMarker([g.lat,g.lng],{radius:7+Math.min(14,g.people.length*2),color:'#1a56db',weight:1,fillColor:'#1a56db',fillOpacity:.55})
        .addTo(mapObj)
        .bindPopup(`<strong>${esc(g.city||'')}${g.country?', '+esc(g.country):''}</strong><br>${g.people.map(esc).join('<br>')}`);
    });
    setTimeout(()=>{ if(!mapObj) return; mapObj.invalidateSize(); if(bounds.length){ try{mapObj.fitBounds(bounds,{padding:[40,40],maxZoom:6});}catch(_){} } },60);
    const ul=document.getElementById('map-unlocated');
    if(ul && unlocated.length){ ul.innerHTML=`<div class="panel" style="margin-top:14px"><p class="ph"><i class="ti ti-map-pin-off"></i>Not shown on map — location not recognised (${unlocated.length})</p>${unlocated.map(u=>`<div class="row-line"><span class="grow">${esc(u.nm)}</span><span class="muted small">${esc(u.loc)}</span></div>`).join('')}</div>`; }
  }

  // ── Reporting ─────────────────────────────────────────────────────────────────
  async function reporting(){
    const el=mount();
    const rows=await D.budgetBySport();
    const max=Math.max(1,...rows.map(r=>r.spent+r.committed));
    el.innerHTML = title('Reporting') + `
      <div class="panel">
        <p class="ph"><i class="ti ti-chart-bar"></i>Travel spend by sport (spent + committed)</p>
        ${rows.map(r=>`<div class="brow">
          <span class="bn">${esc(r.sport)}</span>
          <div class="btrack"><div class="bfill" style="width:${Math.round((r.spent+r.committed)/max*100)}%"></div></div>
          <span class="bv">${money(r.spent+r.committed)}</span>
        </div>`).join('')}
      </div>
      <p class="muted small">More reports (travel days per athlete, coverage gaps) land as the schedule data is migrated.</p>`;
  }

  document.addEventListener('mousemove', dgMove);
  document.addEventListener('mouseup', dgUp);

  return { dashboard, travel, openTrip, budget, roster, reporting, seasonGrid, dgDown, entryForm, submitEntry, removeEntry, worldMap, coveragePlanner, personForm, submitPerson, removePerson, tripForm, submitTrip, removeTrip, legForm, submitLeg, removeLeg, closeModal };
})();
