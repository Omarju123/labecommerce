// Lab 5 Step 5: log in with Supabase Auth
document.getElementById("login-form").addEventListener("submit", async e => {
  e.preventDefault();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  const { error } = await supabaseClient.auth.signInWithPassword({ email, password });
  if (error) {
    alert(error.message);
    return;
  }
  // go back to the page that asked for a login (only plain page names are accepted)
  const next = new URLSearchParams(location.search).get("next") || "";
  window.location.href = /^[a-z-]+\.html$/.test(next) ? next : "index.html";
});
