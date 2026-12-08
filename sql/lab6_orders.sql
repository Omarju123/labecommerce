-- Lab 6 — Checkout and Orders (Supabase → SQL Editor). Our orders table is "orderr".

-- 1) customer_id must hold the Supabase Auth user id (a UUID), not an integer
ALTER TABLE orderr DROP CONSTRAINT IF EXISTS orderr_customer_id_fkey;
ALTER TABLE orderr ALTER COLUMN customer_id TYPE UUID USING customer_id::text::uuid;
ALTER TABLE orderr ADD CONSTRAINT orderr_customer_id_fkey
  FOREIGN KEY (customer_id) REFERENCES auth.users(id);

-- delivery details collected by the checkout form
ALTER TABLE orderr ADD COLUMN IF NOT EXISTS shipping_name    TEXT;
ALTER TABLE orderr ADD COLUMN IF NOT EXISTS shipping_address TEXT;
ALTER TABLE orderr ADD COLUMN IF NOT EXISTS shipping_phone   TEXT;

-- 2) Row Level Security: each customer creates and sees only their own orders
ALTER TABLE orderr ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Customers can insert their own orders" ON orderr;
DROP POLICY IF EXISTS "Customers can view their own orders" ON orderr;
CREATE POLICY "Customers can insert their own orders" ON orderr
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = customer_id);
CREATE POLICY "Customers can view their own orders" ON orderr
  FOR SELECT TO authenticated USING (auth.uid() = customer_id);

ALTER TABLE order_item ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Customers can insert their own order items" ON order_item;
DROP POLICY IF EXISTS "Customers can view their own order items" ON order_item;
CREATE POLICY "Customers can insert their own order items" ON order_item
  FOR INSERT TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM orderr o WHERE o.order_id = order_item.order_id AND o.customer_id = auth.uid())
  );
CREATE POLICY "Customers can view their own order items" ON order_item
  FOR SELECT TO authenticated USING (
    EXISTS (SELECT 1 FROM orderr o WHERE o.order_id = order_item.order_id AND o.customer_id = auth.uid())
  );

-- 3) Step 5: an admin moves an order along  Pending → Paid → Processing → Shipped → Delivered
-- UPDATE orderr SET status = 'Shipped' WHERE order_id = 1;
