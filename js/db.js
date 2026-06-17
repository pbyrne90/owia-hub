// Supabase client singleton. Loaded after the supabase-js UMD bundle (which
// exposes `window.supabase`) and after config.js.

(function () {
  const cfg = window.OWIA_CONFIG;
  if (!cfg || !cfg.SUPABASE_URL || cfg.SUPABASE_URL.includes('YOUR-PROJECT')) {
    console.warn('OWIA: config.js is missing or not filled in. Copy js/config.example.js to js/config.js and add your Supabase URL + anon key.');
    window.OWIA_DB = null;
    return;
  }
  window.OWIA_DB = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
})();
