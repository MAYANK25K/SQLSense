-- SQLSense demo database: a small online store.
--
-- Load it once into an empty PostgreSQL database (Neon, Supabase or a local one)
-- with a user that can create tables, for example:
--   psql "postgresql://USER:PASSWORD@HOST/DBNAME" -f demo/sample_store.sql
-- Then add that database in SQLSense under Connections. Every example prompt
-- in the README and on the Query page is written for these four tables.
--
-- Dates are relative to the day you load it, so "this month" and
-- "last 30 days" always return rows. Running it again resets the data.

DROP TABLE IF EXISTS order_items, orders, products, customers CASCADE;

CREATE TABLE customers (
  id           SERIAL PRIMARY KEY,
  name         TEXT NOT NULL,
  email        TEXT NOT NULL UNIQUE,
  city         TEXT NOT NULL,
  signed_up_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE products (
  id       SERIAL PRIMARY KEY,
  name     TEXT NOT NULL,
  category TEXT NOT NULL,
  price    NUMERIC(10, 2) NOT NULL,
  stock    INT NOT NULL
);

CREATE TABLE orders (
  id          SERIAL PRIMARY KEY,
  customer_id INT NOT NULL REFERENCES customers (id),
  status      TEXT NOT NULL CHECK (status IN ('pending', 'shipped', 'delivered', 'cancelled')),
  created_at  TIMESTAMPTZ NOT NULL
);

CREATE TABLE order_items (
  id         SERIAL PRIMARY KEY,
  order_id   INT NOT NULL REFERENCES orders (id),
  product_id INT NOT NULL REFERENCES products (id),
  quantity   INT NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(10, 2) NOT NULL
);

COMMENT ON TABLE customers IS 'People who created an account in the store';
COMMENT ON TABLE orders IS 'One row per order; status is pending, shipped, delivered or cancelled';
COMMENT ON TABLE order_items IS 'Products in each order; revenue = quantity * unit_price';

-- The same random numbers every time, so everyone gets the same demo data
SELECT setseed(0.42);

INSERT INTO products (name, category, price, stock) VALUES
  ('Wireless Mouse',        'Electronics',  799.00, 120),
  ('Mechanical Keyboard',   'Electronics', 3499.00,  45),
  ('USB-C Hub',             'Electronics', 1599.00,  80),
  ('Noise Cancelling Headphones', 'Electronics', 7999.00, 0),
  ('27-inch Monitor',       'Electronics', 14999.00, 15),
  ('Cotton T-Shirt',        'Clothing',     499.00, 300),
  ('Denim Jeans',           'Clothing',    1799.00, 140),
  ('Running Shoes',         'Clothing',    2999.00,  60),
  ('Winter Jacket',         'Clothing',    4499.00,   0),
  ('Python Crash Course',   'Books',        899.00,  75),
  ('Designing Data-Intensive Applications', 'Books', 1299.00, 30),
  ('Atomic Habits',         'Books',        499.00, 200),
  ('Steel Water Bottle',    'Home',         599.00, 250),
  ('Desk Lamp',             'Home',        1199.00,  90),
  ('Coffee Mug Set',        'Home',         699.00, 110);

INSERT INTO customers (name, email, city, signed_up_at)
SELECT
  first_name || ' ' || last_name,
  lower(first_name || '.' || last_name) || '@example.com',
  (ARRAY['Mumbai', 'Pune', 'Bengaluru', 'Delhi', 'Hyderabad', 'Chennai'])[1 + floor(random() * 6)::int],
  now() - (random() * 365 || ' days')::interval
FROM generate_series(1, 60) AS n,
LATERAL (SELECT
  (ARRAY['Aarav', 'Diya', 'Kabir', 'Ananya', 'Rohan', 'Isha', 'Vivaan', 'Meera', 'Arjun', 'Sara'])[1 + (n % 10)] AS first_name,
  (ARRAY['Sharma', 'Patel', 'Iyer', 'Khan', 'Rao', 'Gupta'])[1 + ((n / 10) % 6)] AS last_name
) AS names;

-- About 250 orders from the first 50 customers, so customers 51 to 60 never order
INSERT INTO orders (customer_id, status, created_at)
SELECT
  c.id,
  (ARRAY['pending', 'shipped', 'delivered', 'delivered', 'delivered', 'cancelled'])[1 + floor(random() * 6)::int],
  c.signed_up_at + random() * (now() - c.signed_up_at)
FROM customers c
CROSS JOIN generate_series(1, 5)
WHERE c.id <= 50 AND random() < 0.95;

-- One to three products per order, at the product's price
INSERT INTO order_items (order_id, product_id, quantity, unit_price)
SELECT o.id, p.id, 1 + floor(random() * 3)::int, p.price
FROM orders o
CROSS JOIN LATERAL (
  SELECT id, price FROM products
  WHERE o.id > 0
  ORDER BY random()
  LIMIT 1 + floor(random() * 3)::int
) AS p;
