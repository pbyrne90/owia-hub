// Staff authentication gate. Email + password via Supabase Auth.
// Shows the login screen until a session exists, then reveals the app shell.

const OWIA_AUTH = (function () {
  const db = window.OWIA_DB;

  function show(el) { document.getElementById(el).style.display = ''; }
  function hide(el) { document.getElementById(el).style.display = 'none'; }

  async function init() {
    if (!db) {
      document.getElementById('login-error').textContent =
        'App not configured yet — add your Supabase keys in js/config.js.';
      document.getElementById('login-error').style.display = 'block';
      show('login-overlay');
      return;
    }
    const { data } = await db.auth.getSession();
    if (data.session) enterApp(data.session);
    else show('login-overlay');

    db.auth.onAuthStateChange((_event, session) => {
      if (session) enterApp(session);
      else { hide('app-shell'); show('login-overlay'); }
    });
  }

  async function login() {
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const err = document.getElementById('login-error');
    err.style.display = 'none';
    const { error } = await db.auth.signInWithPassword({ email, password });
    if (error) {
      err.textContent = error.message;
      err.style.display = 'block';
    }
  }

  function enterApp(session) {
    hide('login-overlay');
    show('app-shell');
    const who = document.getElementById('who');
    if (who) who.textContent = session.user.email;
  }

  async function logout() { await db.auth.signOut(); }

  return { init, login, logout };
})();

window.addEventListener('DOMContentLoaded', OWIA_AUTH.init);
