-- Lab 10: fixes for problems found in the security review (Supabase → SQL Editor)

-- (1) Never trust prices from the browser: copy the real price from the product table
CREATE OR REPLACE FUNCTION public.order_item_use_real_price() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  SELECT price INTO NEW.price FROM product WHERE product_id = NEW.product_id;
  IF NEW.price IS NULL THEN RAISE EXCEPTION 'Product % does not exist', NEW.product_id; END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS order_item_real_price ON order_item;
CREATE TRIGGER order_item_real_price BEFORE INSERT ON order_item
  FOR EACH ROW EXECUTE FUNCTION public.order_item_use_real_price();

-- (2) ...and work out the order total from its items, in the database
CREATE OR REPLACE FUNCTION public.orderr_recalculate_total() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE orderr SET total = (SELECT COALESCE(SUM(quantity * price), 0) FROM order_item WHERE order_id = NEW.order_id)
  WHERE order_id = NEW.order_id;
  RETURN NULL;
END $$;
DROP TRIGGER IF EXISTS orderr_total_from_items ON order_item;
CREATE TRIGGER orderr_total_from_items AFTER INSERT ON order_item
  FOR EACH ROW EXECUTE FUNCTION public.orderr_recalculate_total();

-- (3) Only known statuses, and customers may only create Pending / Paid orders
ALTER TABLE orderr DROP CONSTRAINT IF EXISTS orderr_status_check;
ALTER TABLE orderr ADD CONSTRAINT orderr_status_check
  CHECK (status IN ('Pending', 'Paid', 'Processing', 'Shipped', 'Delivered', 'Cancelled'));
DROP POLICY IF EXISTS "Customers can insert their own orders" ON orderr;
CREATE POLICY "Customers can insert their own orders" ON orderr
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = customer_id AND status IN ('Pending', 'Paid'));

-- (4) Input limits enforced by the database, not only by the checkout form
ALTER TABLE orderr DROP CONSTRAINT IF EXISTS orderr_shipping_lengths;
ALTER TABLE orderr ADD CONSTRAINT orderr_shipping_lengths CHECK (
  length(shipping_name) <= 100 AND length(shipping_address) <= 300 AND length(shipping_phone) <= 20);
ALTER TABLE order_item DROP CONSTRAINT IF EXISTS order_item_quantity_limit;
ALTER TABLE order_item ADD CONSTRAINT order_item_quantity_limit CHECK (quantity BETWEEN 1 AND 20);
