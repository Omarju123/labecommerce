#!/usr/bin/env bash
# Lab 7 — calling the Supabase REST API (PostgREST) directly with curl.
# Run in the Codespace terminal:  bash docs/lab7-curl-tests.sh
BASE="https://usrkmmwlvsmrukutghit.supabase.co/rest/v1"
ANON="sb_publishable_UA1n2-nHifuOqWH4vyZErw_uKJCiHLp"    # public anon key (protected by RLS, safe to publish)
show='\n[HTTP %{http_code}]\n\n'

echo "--- 1) GET every product"
curl -s -w "$show" "$BASE/product?select=*" -H "apikey: $ANON" -H "Authorization: Bearer $ANON"

echo "--- 2a) GET products cheaper than 1000"
curl -s -w "$show" "$BASE/product?select=name,price&price=lt.1000&order=price.asc" -H "apikey: $ANON" -H "Authorization: Bearer $ANON"

echo "--- 2b) GET phones (category_id = 3) sorted by name"
curl -s -w "$show" "$BASE/product?select=name,price&category_id=eq.3&order=name.asc" -H "apikey: $ANON" -H "Authorization: Bearer $ANON"

echo "--- 2c) GET products with 5 or fewer in stock"
curl -s -w "$show" "$BASE/product?select=name,stock&stock=lte.5" -H "apikey: $ANON" -H "Authorization: Bearer $ANON"

echo "--- 3) POST a new product (RLS should block it)"
curl -s -w "$show" -X POST "$BASE/product" -H "apikey: $ANON" -H "Authorization: Bearer $ANON" \
  -H "Content-Type: application/json" -H "Prefer: return=representation" \
  -d '{"name": "USB-C Hub", "price": 149, "stock": 20, "category_id": 2}'

echo "--- 4a) PATCH the first product's stock"
curl -s -w "$show" -X PATCH "$BASE/product?product_id=eq.7" -H "apikey: $ANON" -H "Authorization: Bearer $ANON" \
  -H "Content-Type: application/json" -H "Prefer: return=representation" -d '{"stock": 5}'

echo "--- 4b) DELETE a product"
curl -s -w "$show" -X DELETE "$BASE/product?product_id=eq.21" -H "apikey: $ANON" -H "Authorization: Bearer $ANON" \
  -H "Prefer: return=representation"

echo "--- extra) wrong table name -> 404, no key -> 401"
curl -s -w "$show" "$BASE/products" -H "apikey: $ANON" -H "Authorization: Bearer $ANON"
curl -s -w "$show" "$BASE/product"
