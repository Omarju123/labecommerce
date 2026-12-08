// ===== Lab 5 Part B: login state in the navbar, logout, and the checkout gate =====

async function updateNavForAuth() {
  const navSlot = document.getElementById("auth-nav-slot");
  if (!navSlot) return;
  const { data: { user } } = await supabaseClient.auth.getUser();
  if (user) {
    navSlot.innerHTML = `<span class="hello">Hi, ${escapeHtml(user.email)}</span>
                         <a href="#" id="logout-link">Log out</a>`;
    document.getElementById("logout-link").onclick = e => { e.preventDefault(); logout(); };
  } else {
    navSlot.innerHTML = `<a href="login.html">Login</a><a href="register.html">Sign up</a>`;
  }
}

async function logout() {
  await supabaseClient.auth.signOut();
  window.location.href = "index.html";
}

// Call at the top of checkout: visitors who are not logged in are sent to the login page.
async function requireLogin() {
  const { data: { user } } = await supabaseClient.auth.getUser();
  if (!user) {
    const here = location.pathname.split("/").pop() || "index.html";
    window.location.href = "login.html?next=" + encodeURIComponent(here);
  }
  return user;
}

document.addEventListener("DOMContentLoaded", updateNavForAuth);
