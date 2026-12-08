// ===== Lab 5 Part A: the shopping cart lives in localStorage =====
// localStorage only stores strings, so the cart array is saved as JSON.

function getCart() {
  return JSON.parse(localStorage.getItem("cart") || "[]");
}

function saveCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
  showCartBadge();
}

function addToCart(product) {
  const cart = getCart();
  const existing = cart.find(item => item.product_id === product.product_id);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ product_id: product.product_id, name: product.name, price: Number(product.price), quantity: 1 });
  }
  saveCart(cart);
}

function removeFromCart(productId) {
  saveCart(getCart().filter(item => item.product_id !== productId));
}

function updateQuantity(productId, quantity) {
  quantity = Number(quantity);
  if (!Number.isInteger(quantity) || quantity <= 0) return removeFromCart(productId);
  const cart = getCart().map(item =>
    item.product_id === productId ? { ...item, quantity } : item
  );
  saveCart(cart);
}

function cartTotal(cart = getCart()) {
  return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

// number of items next to "Cart" in the navbar
function showCartBadge() {
  const badge = document.getElementById("cart-badge");
  if (badge) badge.textContent = getCart().reduce((n, item) => n + item.quantity, 0);
}
document.addEventListener("DOMContentLoaded", showCartBadge);
