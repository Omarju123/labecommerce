// Supabase connection used by every page (load it right after the supabase-js CDN script).
// window.supabase is the library itself, so the client gets its own name: supabaseClient.
const SUPABASE_URL = "https://usrkmmwlvsmrukutghit.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_UA1n2-nHifuOqWH4vyZErw_uKJCiHLp";
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Turns <, >, &, quotes into safe text before we put anything into innerHTML (XSS protection).
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text == null ? "" : String(text);
  return div.innerHTML.replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

// 3499 -> "AED 3,499.00"
function money(value) {
  return "AED " + Number(value).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
