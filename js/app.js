// App navigation. Renders the sidebar and mounts the selected view.

const OWIA_APP = (function () {
  const NAV = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'travel',    label: 'Travel & logistics' },
    { id: 'budget',    label: 'Travel budget' },
    { id: 'roster',    label: 'Roster' },
    { id: 'reporting', label: 'Reporting' },
  ];

  function start() {
    const side = document.getElementById('sidebar');
    side.innerHTML = NAV.map(n =>
      `<button class="nav-item" data-id="${n.id}" onclick="OWIA_APP.go('${n.id}')">${n.label}</button>`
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
