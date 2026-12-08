// ===== Lab 6 Step 4: confirmation page =====
const orderId = new URLSearchParams(window.location.search).get("id");

async function loadConfirmation() {
  await requireLogin();
  document.getElementById("order-number").textContent = "#" + orderId;

  const { data: order } = await supabaseClient.from("orderr").select("*").eq("order_id", orderId).single();
  const { data: items } = await supabaseClient
    .from("order_item")
    .select("*, product(name)")
    .eq("order_id", orderId);

  if (!order) {   // RLS returns nothing if the order belongs to someone else
    document.getElementById("items").innerHTML = "<p>Order not found.</p>";
    return;
  }
  // order_date is saved in UTC without a time zone, so add "Z" before converting to local time
  const date = /Z|[+-]\d\d:?\d\d$/.test(order.order_date) ? order.order_date : order.order_date + "Z";
  document.getElementById("order-status").textContent = order.status;
  document.getElementById("order-date").textContent = new Date(date).toLocaleString("en-GB");
  document.getElementById("items").innerHTML = (items || []).map(i =>
    `<p class="summary-line"><span>${escapeHtml(i.product.name)} × ${i.quantity}</span><span>${money(i.price * i.quantity)}</span></p>`
  ).join("");
  document.getElementById("order-total").textContent = money(order.total);
}
loadConfirmation();
