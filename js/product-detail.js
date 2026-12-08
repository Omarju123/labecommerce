// Product detail page (Lab 4) with an Add to Cart button (Lab 5)
const productId = new URLSearchParams(window.location.search).get("id");

async function loadProduct() {
  const box = document.getElementById("detail");
  const { data: product } = await supabaseClient
    .from("product")
    .select("*, category(category_name)")
    .eq("product_id", productId)
    .single();

  if (!product) {
    box.innerHTML = "<p>Product not found.</p>";
    return;
  }
  box.innerHTML = `
    <span class="tag">${escapeHtml(product.category ? product.category.category_name : "")}</span>
    <h2>${escapeHtml(product.name)}</h2>
    <p>${escapeHtml(product.description || "")}</p>
    <p class="price">${money(product.price)}</p>
    <p>${product.stock > 0 ? product.stock + " in stock" : "Out of stock"}</p>
    <button id="add-detail" ${product.stock === 0 ? "disabled" : ""}>Add to Cart</button>`;
  document.getElementById("add-detail").onclick = e => {
    addToCart(product);
    e.target.textContent = "✓ Added";
  };
}
loadProduct();
