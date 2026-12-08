// ===== Lab 9: "smart" product search — plain JavaScript, no API key =====
// Every product gets a score for how well it matches the words in the query;
// the best five are shown. This is keyword matching, not real AI.

// Step 1 — score one product against the query words
function scoreProduct(product, queryWords) {
  const name = product.name.toLowerCase();
  const rest = `${product.description || ""} ${product.category || ""}`.toLowerCase();
  let score = 0;
  queryWords.forEach(word => {
    if (name.includes(word) || rest.includes(word)) score += 3;  // each query word that matches
    if (name.includes(word)) score += 1;                         // small bonus when it is in the name
  });
  return score;
}

// Step 2 — price rule: "under 500", "below 500", "less than 500", "max 500"
function extractMaxPrice(query) {
  const match = query.match(/(?:under|below|less than|max)\s+(\d+)/i);
  return match ? Number(match[1]) : null;
}

function smartSearch(query, products) {
  const maxPrice = extractMaxPrice(query);
  const candidates = maxPrice ? products.filter(p => p.price <= maxPrice) : products;

  // take the price phrase out, then ignore short filler words ("a", "to", "is") — simple stopword removal
  const queryWords = query.toLowerCase()
    .replace(/(?:under|below|less than|max)\s+\d+/g, " ")
    .split(/\s+/)
    .filter(w => w.length > 2);

  return candidates
    .map(p => ({ product: p, score: scoreProduct(p, queryWords) }))
    .filter(r => queryWords.length === 0 || r.score > 0)   // a price-only query keeps everything in range
    .sort((a, b) => b.score - a.score || a.product.price - b.product.price)
    .slice(0, 5)
    .map(r => r.product);
}

// Step 3 — the search box on products.html
const smartInput = document.getElementById("smart-search");
if (smartInput) {
  smartInput.addEventListener("input", async e => {
    const query = e.target.value;
    const resultsDiv = document.getElementById("smart-results");
    if (query.trim().length < 3) { resultsDiv.innerHTML = ""; return; }

    // app.js has already downloaded the catalogue, so we search that copy
    const products = catalogue.length ? catalogue : await loadProducts();
    const matches = smartSearch(query, products);

    resultsDiv.innerHTML = matches.length
      ? matches.map(p => `
          <li>
            <a href="product-detail.html?id=${p.product_id}">${escapeHtml(p.name)}</a>
            <span>${money(p.price)}</span>
          </li>`).join("")
      : "<li>No matches. Try different words.</li>";
  });
}
