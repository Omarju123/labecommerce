// Lab 5 Step 7: checkout is only for logged-in customers (the order form arrives in Lab 6)
requireLogin().then(user => {
  if (user) document.getElementById("checkout-note").textContent =
    "You are logged in as " + user.email + ".";
});
