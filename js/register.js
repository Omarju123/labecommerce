// Lab 5 Step 5: create an account with Supabase Auth (Supabase stores the password, not us)
document.getElementById("register-form").addEventListener("submit", async e => {
  e.preventDefault();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  const { error } = await supabaseClient.auth.signUp({ email, password });
  if (error) {
    alert(error.message);
    return;
  }
  await supabaseClient.auth.signOut();   // the customer logs in on the next page
  alert("Account created — you can now log in.");
  window.location.href = "login.html";
});
