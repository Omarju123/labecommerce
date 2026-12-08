-- Lab 8: SAMPLE order history so the dashboard has a trend to show (Sep–Dec 2026).
-- Every sample order is marked shipping_address = 'Lab 8 sample data' so it can be removed:
--   DELETE FROM order_item WHERE order_id IN (SELECT order_id FROM orderr WHERE shipping_address = 'Lab 8 sample data');
--   DELETE FROM orderr WHERE shipping_address = 'Lab 8 sample data';
DO $$
DECLARE
  buyer uuid := (SELECT id FROM auth.users ORDER BY created_at LIMIT 1);
  new_order int;
  r record;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    ('2026-09-05 11:00'::timestamp, 'Delivered',  ARRAY['HP Laptop','Wireless Mouse'],            ARRAY[1,1]),
    ('2026-09-14 19:30',            'Delivered',  ARRAY['Android Phone','Phone Case','Screen Protector'], ARRAY[1,1,2]),
    ('2026-09-28 16:10',            'Delivered',  ARRAY['Keyboard','USB Cable'],                   ARRAY[1,3]),
    ('2026-10-04 10:45',            'Delivered',  ARRAY['Lenovo Laptop','Laptop Stand'],           ARRAY[1,1]),
    ('2026-10-12 21:15',            'Delivered',  ARRAY['Smartphone Y','Power Bank'],              ARRAY[1,1]),
    ('2026-10-21 13:40',            'Cancelled',  ARRAY['Gaming PC'],                              ARRAY[1]),
    ('2026-10-30 18:05',            'Delivered',  ARRAY['Headphones','USB Drive','Wireless Mouse'],ARRAY[1,2,1]),
    ('2026-11-06 12:20',            'Delivered',  ARRAY['Dell Laptop','Dell Monitor'],             ARRAY[1,1]),
    ('2026-11-11 20:50',            'Delivered',  ARRAY['Smartphone Z','Phone Case'],              ARRAY[2,2]),
    ('2026-11-19 09:35',            'Delivered',  ARRAY['Gaming PC','Gaming Mouse'],               ARRAY[1,1]),
    ('2026-11-25 17:25',            'Shipped',    ARRAY['Lenovo Laptop','Wireless Mouse'],         ARRAY[1,1]),
    ('2026-11-30 22:00',            'Shipped',    ARRAY['Headphones','Screen Protector'],          ARRAY[2,1]),
    ('2026-12-02 14:15',            'Processing', ARRAY['HP Laptop','Laptop Stand'],               ARRAY[1,1]),
    ('2026-12-04 10:05',            'Paid',       ARRAY['Android Phone','Power Bank'],             ARRAY[1,1]),
    ('2026-12-06 16:45',            'Paid',       ARRAY['Wireless Mouse','Keyboard','USB Cable'],  ARRAY[2,1,2]),
    ('2026-12-07 20:30',            'Pending',    ARRAY['Dell Monitor'],                           ARRAY[1])
  ) AS t(placed_at, status, names, qtys)
  LOOP
    INSERT INTO orderr (customer_id, order_date, status, total, shipping_name, shipping_address, shipping_phone)
    VALUES (buyer, r.placed_at, r.status, 0, 'Sample Customer', 'Lab 8 sample data', '+971550000000')
    RETURNING order_id INTO new_order;

    INSERT INTO order_item (order_id, product_id, quantity, price)
    SELECT new_order, p.product_id, x.qty, p.price
    FROM unnest(r.names, r.qtys) AS x(pname, qty)
    JOIN product p ON p.name = x.pname;

    UPDATE orderr SET total = (SELECT SUM(quantity * price) FROM order_item WHERE order_id = new_order)
    WHERE order_id = new_order;
  END LOOP;
END $$;
