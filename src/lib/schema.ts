// Tables are created on first start (idempotent), so deploying needs no separate migration step.
// Money is stored in sen (RM 1 = 100).
export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS brands (
  id SERIAL PRIMARY KEY, name TEXT NOT NULL UNIQUE, sort INT NOT NULL DEFAULT 0, active BOOLEAN NOT NULL DEFAULT TRUE
);
CREATE TABLE IF NOT EXISTS categories (
  id SERIAL PRIMARY KEY, key TEXT NOT NULL UNIQUE, name_en TEXT NOT NULL, name_zh TEXT NOT NULL DEFAULT '', name_ms TEXT NOT NULL DEFAULT '', sort INT NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY, sku TEXT NOT NULL UNIQUE, brand_id INT REFERENCES brands(id), category_id INT REFERENCES categories(id),
  line TEXT NOT NULL DEFAULT '',
  name_en TEXT NOT NULL, name_zh TEXT NOT NULL DEFAULT '', name_ms TEXT NOT NULL DEFAULT '',
  features_en TEXT NOT NULL DEFAULT '', features_zh TEXT NOT NULL DEFAULT '', features_ms TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '', retail_price INT NOT NULL DEFAULT 0, trade_price INT NOT NULL DEFAULT 0,
  sided BOOLEAN NOT NULL DEFAULT FALSE, stock INT NOT NULL DEFAULT 0, warranty TEXT NOT NULL DEFAULT '',
  active BOOLEAN NOT NULL DEFAULT TRUE, sort INT NOT NULL DEFAULT 0, created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS vehicles (
  id SERIAL PRIMARY KEY, make TEXT NOT NULL, model TEXT NOT NULL, years TEXT NOT NULL DEFAULT '', sort INT NOT NULL DEFAULT 0,
  UNIQUE (make, model, years)
);
CREATE TABLE IF NOT EXISTS fitments (
  product_id INT NOT NULL REFERENCES products(id) ON DELETE CASCADE, vehicle_id INT NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  PRIMARY KEY (product_id, vehicle_id)
);
CREATE TABLE IF NOT EXISTS pickup_points (
  id SERIAL PRIMARY KEY, name TEXT NOT NULL, address TEXT NOT NULL DEFAULT '', hours TEXT NOT NULL DEFAULT '', active BOOLEAN NOT NULL DEFAULT TRUE, sort INT NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS settings ( key TEXT PRIMARY KEY, value TEXT NOT NULL DEFAULT '' );
CREATE TABLE IF NOT EXISTS customers (
  id SERIAL PRIMARY KEY, company TEXT NOT NULL, ssm_no TEXT NOT NULL DEFAULT '', contact_name TEXT NOT NULL, phone TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL DEFAULT '', address TEXT NOT NULL DEFAULT '', state TEXT NOT NULL DEFAULT '',
  password_hash TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending', note TEXT NOT NULL DEFAULT '', created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY, no TEXT NOT NULL UNIQUE, token TEXT NOT NULL, customer_id INT REFERENCES customers(id),
  name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT NOT NULL DEFAULT '',
  fulfilment TEXT NOT NULL, pickup_point_id INT REFERENCES pickup_points(id), address TEXT NOT NULL DEFAULT '', state TEXT NOT NULL DEFAULT '',
  payment TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'new', pay_status TEXT NOT NULL DEFAULT 'unpaid',
  subtotal INT NOT NULL, shipping INT NOT NULL, total INT NOT NULL, is_trade BOOLEAN NOT NULL DEFAULT FALSE,
  lang TEXT NOT NULL DEFAULT 'en', customer_note TEXT NOT NULL DEFAULT '', staff_note TEXT NOT NULL DEFAULT '',
  gateway_ref TEXT NOT NULL DEFAULT '', created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS order_items (
  id SERIAL PRIMARY KEY, order_id INT NOT NULL REFERENCES orders(id) ON DELETE CASCADE, product_id INT REFERENCES products(id),
  sku TEXT NOT NULL, name TEXT NOT NULL, side TEXT NOT NULL DEFAULT '', qty INT NOT NULL, unit_price INT NOT NULL, line_total INT NOT NULL
);
CREATE INDEX IF NOT EXISTS orders_created ON orders (created_at DESC);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS fee INT NOT NULL DEFAULT 0;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS push_token TEXT NOT NULL DEFAULT '';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS source TEXT NOT NULL DEFAULT 'web';
ALTER TABLE customers ADD COLUMN IF NOT EXISTS kind TEXT NOT NULL DEFAULT 'trade';
UPDATE customers SET kind = 'workshop' WHERE kind = 'trade';
ALTER TABLE customers ADD COLUMN IF NOT EXISTS points_adjust INT NOT NULL DEFAULT 0;
ALTER TABLE products ADD COLUMN IF NOT EXISTS shop_price INT NOT NULL DEFAULT 0;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS price_level TEXT NOT NULL DEFAULT 'retail';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS tier_name TEXT NOT NULL DEFAULT '';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS discount INT NOT NULL DEFAULT 0;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS receipt_url TEXT NOT NULL DEFAULT '';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS receipt_at TIMESTAMPTZ;
ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS gen TEXT NOT NULL DEFAULT '';
ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS engine TEXT NOT NULL DEFAULT '';
ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS cc INT NOT NULL DEFAULT 0;
ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS trans TEXT NOT NULL DEFAULT '';
ALTER TABLE vehicles DROP CONSTRAINT IF EXISTS vehicles_make_model_years_key;
DROP INDEX IF EXISTS vehicles_car_uniq;
CREATE UNIQUE INDEX IF NOT EXISTS vehicles_car_uniq2 ON vehicles (make, model, years, gen, engine, trans);
ALTER TABLE pickup_points ADD COLUMN IF NOT EXISTS lat DOUBLE PRECISION;
ALTER TABLE pickup_points ADD COLUMN IF NOT EXISTS lng DOUBLE PRECISION;
INSERT INTO settings (key, value) VALUES ('duitnow_qr', ''), ('duitnow_name', '') ON CONFLICT (key) DO NOTHING;
CREATE TABLE IF NOT EXISTS tiers (
  id SERIAL PRIMARY KEY, name TEXT NOT NULL, mark TEXT NOT NULL DEFAULT '', min_points INT NOT NULL DEFAULT 0, discount_pct REAL NOT NULL DEFAULT 0, sort INT NOT NULL DEFAULT 0
);
INSERT INTO tiers (name, mark, min_points, discount_pct, sort) SELECT * FROM (VALUES ('Member', '', 0, 0::real, 0), ('Bronze', '梅', 5000, 2::real, 1), ('Silver', '竹', 20000, 4::real, 2), ('Gold', '松', 50000, 6::real, 3)) AS t(name, mark, min_points, discount_pct, sort) WHERE NOT EXISTS (SELECT 1 FROM tiers);
INSERT INTO settings (key, value) VALUES ('tier_kinds', 'workshop,shop'), ('points_per_rm', '1'), ('points_months', '0') ON CONFLICT (key) DO NOTHING;
INSERT INTO settings (key, value) VALUES ('online_fee_pct', '3'), ('online_fee_fixed', '200') ON CONFLICT (key) DO NOTHING;

CREATE TABLE IF NOT EXISTS banners (
  id SERIAL PRIMARY KEY, image_url TEXT NOT NULL, link TEXT NOT NULL DEFAULT '', title TEXT NOT NULL DEFAULT '', sort INT NOT NULL DEFAULT 0, active BOOLEAN NOT NULL DEFAULT TRUE
);
ALTER TABLE products ADD COLUMN IF NOT EXISTS oem TEXT NOT NULL DEFAULT '';
CREATE TABLE IF NOT EXISTS uploads ( name TEXT PRIMARY KEY, type TEXT NOT NULL, data BYTEA NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT now() );
`;
