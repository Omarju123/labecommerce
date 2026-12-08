// ===== Lab 6: checkout → "orderr" + "order_item" rows → confirmation page =====
// (our orders table is called "orderr" in Supabase)

function showError(msg) {
  document.getElementById("form-error").textContent = msg;
}

function showSummary() {
  const cart = getCart();
  if (cart.length === 0) { window.location.href = "cart.html"; return; }
  document.getElementById("summary-items").innerHTML = cart.map(item =>
    `<p class="summary-line"><span>${escapeHtml(item.name)} × ${item.quantity}</span><span>${money(item.price * item.quantity)}</span></p>`
  ).join("");
  document.getElementById("summary-total").textContent = money(cartTotal(cart));
}

// Step 1 — collect and validate the delivery details
document.getElementById("checkout-form").addEventListener("submit", async e => {
  e.preventDefault();
  const name = document.getElementById("name").value.trim();
  const address = document.getElementById("address").value.trim();
  const phone = document.getElementById("phone").value.trim();

  if (!name || !address) return showError("Name and address are required.");
  // digits only after removing spaces; optional + at the start; 7–15 digits
  if (!/^\+?\d{7,15}$/.test(phone.replace(/\s+/g, ""))) return showError("Enter a valid phone number.");
  showError("");

  const btn = document.getElementById("place-btn");
  btn.disabled = true;
  btn.textContent = "Placing order…";
  if (!(await placeOrder(name, address, phone))) {
    btn.disabled = false;
    btn.textContent = "Place Order";
  }
});

// Step 2 — create the order and its items
async function placeOrder(name, address, phone) {
  const { data: { user } } = await supabaseClient.auth.getUser();
  if (!user) { window.location.href = "login.html?next=checkout.html"; return false; }

  const cart = getCart();
  const subtotal = cartTotal(cart);

  // A payment gateway (e.g. Stripe) would charge the card HERE and only continue if it succeeded.
  const { data: order, error } = await supabaseClient
    .from("orderr")
    .insert([{ customer_id: user.id, total: subtotal, status: "Paid",
               shipping_name: name, shipping_address: address, shipping_phone: phone }])
    .select()
    .single();
  if (error) { showError("Could not place order: " + error.message); return false; }

  const items = cart.map(item => ({
    order_id: order.order_id,
    product_id: item.product_id,
    quantity: item.quantity,
    price: item.price,
  }));
  const { error: itemError } = await supabaseClient.from("order_item").insert(items);
  if (itemError) { showError("Order saved but its items failed: " + itemError.message); return false; }

  localStorage.removeItem("cart");          // only after BOTH inserts worked
  window.location.href = `order-confirmation.html?id=${order.order_id}`;
  return true;
}

requireLogin().then(user => { if (user) showSummary(); });
