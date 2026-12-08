-- Data fix (found while doing Lab 5): the Lab 3 seed script was run several times,
-- so every product appeared 2-4 times (60 rows for 20 products).
-- Keep the first copy (lowest product_id) of each product and delete the rest.
DELETE FROM product p
USING product keep
WHERE p.name = keep.name
  AND p.product_id > keep.product_id
  AND NOT EXISTS (SELECT 1 FROM order_item oi WHERE oi.product_id = p.product_id);

-- Stop it happening again: product names must be unique.
ALTER TABLE product ADD CONSTRAINT product_name_unique UNIQUE (name);

SELECT count(*) AS products_left FROM product;
