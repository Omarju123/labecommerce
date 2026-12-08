// Lab 5 Step 3: show the cart with line totals, a subtotal and an empty-cart message

function renderCart() {
  const cart = getCart();
  const tbody = document.getElementById("cart-items");
  const table = document.getElementById("cart-table");
  const summary = document.getElementById("cart-summary");
  const emptyMsg = document.getElementById("empty-msg");

  if (cart.length === 0) {
    table.style.display = "none";
    summary.style.display = "none";
    emptyMsg.innerHTML = 'Your cart is empty. <a href="products.html">Start shopping</a>';
    return;
  }
  table.style.display = "";
  summary.style.display = "";
  emptyMsg.textContent = "";

  let subtotal = 0;
  tbody.innerHTML = cart.map(item => {
    const line = item.price * item.quantity;
    subtotal += line;
    return `
      <tr>
        <td>${escapeHtml(item.name)}</td>
        <td>${money(item.price)}</td>
        <td><input type="number" min="1" value="${item.quantity}"
                   onchange="updateQuantity(${item.product_id}, this.value); renderCart();"></td>
        <td><strong>${money(line)}</strong></td>
        <td><button onclick="removeFromCart(${item.product_id}); renderCart();">Remove</button></td>
      </tr>`;
  }).join("");
  document.getElementById("subtotal").textContent =
    subtotal.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

renderCart();
