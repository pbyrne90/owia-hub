// App navigation. Renders the sidebar and mounts the selected view.

const OWIA_APP = (function () {
  const NAV = [
    { id: 'dashboard', label: 'Dashboard',          icon: 'layout-dashboard' },
    { id: 'travel',    label: 'Travel & logistics', icon: 'plane' },
    { id: 'seasonGrid',label: 'Whereabouts',         icon: 'layout-grid' },
    { id: 'worldMap',  label: 'World map',          icon: 'world' },
    { id: 'budget',    label: 'Travel budget',      icon: 'coin' },
    { id: 'coveragePlanner', label: 'Coverage',     icon: 'shield-check' },
    { id: 'roster',    label: 'Roster',             icon: 'users' },
    { id: 'reporting', label: 'Reporting',          icon: 'chart-bar' },
  ];

  function start() {
    const side = document.getElementById('sidebar');
    side.innerHTML = NAV.map(n =>
      `<button class="nav-item" data-id="${n.id}" onclick="OWIA_APP.go('${n.id}')"><i class="ti ti-${n.icon}"></i>${n.label}</button>`
    ).join('');
    go('dashboard');
  }

  function go(id) {
    document.querySelectorAll('.nav-item').forEach(b =>
      b.classList.toggle('on', b.dataset.id === id));
    const view = OWIA_VIEWS[id];
    if (view) view();
  }

  return { start, go };
})();
