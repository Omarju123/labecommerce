# ShopNow — labecommerce

E-Commerce course project by Omar Magd Juratly (Ajman University).
A small electronics store in plain HTML / CSS / JavaScript, hosted on **GitHub Pages**, with **Supabase** (PostgreSQL + Auth) behind it.

**Live site:** https://omarju123.github.io/labecommerce/

| Lab | Topic | Main files |
|-----|-------|-----------|
| 4 | Catalogue from Supabase | `js/app.js`, `product-detail.html` |
| 5 | localStorage cart, sign up / login / logout | `js/cart.js`, `js/cart-view.js`, `js/auth.js`, `register.html`, `login.html` |
| 6 | Checkout → `orderr` + `order_item`, RLS, confirmation | `checkout.html`, `js/checkout.js`, `order-confirmation.html`, `sql/lab6_orders.sql` |
| 7 | REST API with curl | `docs/lab7-curl-tests.sh` |
| 8 | KPIs + Google Sheets dashboard | `sql/lab8_kpi_queries.sql`, `sql/lab8_sample_orders.sql` |
| 9 | Smart search (keyword scoring, price rules) | `js/smart-search.js` |
| 10 | Deployment + security fixes | `sql/lab10_security_fixes.sql`, `escapeHtml()` in `js/config.js` |

Data fix: `sql/fix_duplicate_products.sql` removed 40 duplicate product rows and made product names unique.
