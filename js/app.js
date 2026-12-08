// Products from Supabase (Lab 4) + search / category / sort (Lab 2) + Add to Cart (Lab 5)

let catalogue = [];                       // all products loaded from the database
let filters = { text: "", category: "All", sort: "default" };

function stockText(stock) {
  if (stock === 0) return ["Out of Stock", "out"];
  if (stock <= 5) return ["Low Stock", "low"];
  return ["In Stock", "in"];
}

function renderProducts(list, targetId = "product-list") {
  const container = document.getElementById(targetId);
  if (!container) return;
  if (list.length === 0) {
    container.innerHTML = "<p>No products match your search.</p>";
    return;
  }
  container.innerHTML = list.map(prod => {
    const [label, cls] = stockText(prod.stock);
    return `
      <div class="product">
        <span class="tag">${escapeHtml(prod.category)}</span>
        <h3>${escapeHtml(prod.name)}</h3>
        <p class="price">${money(prod.price)}</p>
        <p class="stock ${cls}">${label}</p>
        <button class="add-btn" data-id="${prod.product_id}" ${prod.stock === 0 ? "disabled" : ""}>Add to Cart</button>
        <a href="product-detail.html?id=${prod.product_id}">View details</a>
      </div>`;
  }).join("");
}

// Add to Cart: one listener for all buttons (no JSON inside onclick attributes)
document.addEventListener("click", e => {
  const btn = e.target.closest(".add-btn");
  if (!btn) return;
  const prod = catalogue.find(p => p.product_id === Number(btn.dataset.id));
  if (!prod) return;
  addToCart(prod);
  btn.textContent = "✓ Added";
  setTimeout(() => { btn.textContent = "Add to Cart"; }, 1000);
});

async function loadProducts() {
  const { data, error } = await supabaseClient
    .from("product")
    .select("*, category(category_name)")
    .order("name");
  if (error) {
    const box = document.getElementById("product-list") || document.getElementById("featured-products");
    if (box) box.innerHTML = `<p>Could not load products: ${escapeHtml(error.message)}</p>`;
    return [];
  }
  catalogue = data.map(p => ({ ...p, price: Number(p.price), category: p.category ? p.category.category_name : "" }));
  return catalogue;
}

function applyFilters() {
  let list = catalogue.filter(p =>
    p.name.toLowerCase().includes(filters.text) &&
    (filters.category === "All" || p.category === filters.category));
  if (filters.sort === "low-high") list = [...list].sort((a, b) => a.price - b.price);
  if (filters.sort === "high-low") list = [...list].sort((a, b) => b.price - a.price);
  renderProducts(list);
}

async function startProductsPage() {
  await loadProducts();
  const cats = ["All", ...new Set(catalogue.map(p => p.category).filter(Boolean))];
  document.getElementById("category-buttons").innerHTML = cats.map(c =>
    `<button class="category-btn${c === "All" ? " active" : ""}" data-category="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join("");
  applyFilters();

  document.getElementById("search-box").addEventListener("input", e => {
    filters.text = e.target.value.trim().toLowerCase();
    applyFilters();
  });
  document.querySelectorAll(".category-btn").forEach(btn => btn.addEventListener("click", () => {
    document.querySelectorAll(".category-btn").forEach(b => b.classList.toggle("active", b === btn));
    filters.category = btn.dataset.category;
    applyFilters();
  }));
  document.getElementById("sort-select").addEventListener("change", e => {
    filters.sort = e.target.value;
    applyFilters();
  });
}

async function startHomePage() {
  await loadProducts();
  renderProducts(catalogue.filter(p => p.stock > 0).slice(0, 6), "featured-products");
}

if (document.getElementById("product-list")) startProductsPage();
if (document.getElementById("featured-products")) startHomePage();
