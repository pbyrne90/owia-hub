// Staff authentication gate. Email + password via Supabase Auth.
// In demo mode (no Supabase configured) the app opens straight into sample data.

const OWIA_AUTH = (function () {
  const db = window.OWIA_DB;

  function show(el){ document.getElementById(el).style.display=''; }
  function hide(el){ document.getElementById(el).style.display='none'; }

  async function init() {
    if (!db) {                       // demo mode
      hide('login-overlay');
      document.getElementById('demo-banner').style.display='';
      document.getElementById('who').textContent='Demo';
      show('app-shell');
      OWIA_APP.start();
      return;
    }
    const { data } = await db.auth.getSession();
    if (data.session) enterApp(data.session);
    else show('login-overlay');
    db.auth.onAuthStateChange((_e, session) => {
      if (session) enterApp(session);
      else { hide('app-shell'); show('login-overlay'); }
    });
  }

  async function login() {
    const email=document.getElementById('email').value.trim();
    const password=document.getElementById('password').value;
    const err=document.getElementById('login-error'); err.style.display='none';
    const { error } = await db.auth.signInWithPassword({ email, password });
    if (error){ err.textContent=error.message; err.style.display='block'; }
  }

  function enterApp(session){
    hide('login-overlay'); show('app-shell');
    document.getElementById('who').textContent=session.user.email;
    OWIA_APP.start();
  }

  async function logout(){ if (db) await db.auth.signOut(); }

  return { init, login, logout };
})();

window.addEventListener('DOMContentLoaded', OWIA_AUTH.init);
