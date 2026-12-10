-- Online orders from a café's website, and booking requests from its booking form.
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  cafe_id TEXT NOT NULL REFERENCES cafes(id),
  code TEXT NOT NULL,                  -- short order number shown to the customer and staff
  token_hash TEXT NOT NULL,            -- the customer's status link, stored only as a hash
  items TEXT NOT NULL,                 -- JSON [{n, q, p, note}], prices from the café's menu at order time
  total_cents INTEGER NOT NULL,
  mode TEXT NOT NULL CHECK (mode IN ('pickup','dinein')),
  table_no TEXT,
  pickup TEXT,                         -- 'asap' or 'HH:MM' (Singapore time)
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  note TEXT,
  pay_method TEXT NOT NULL CHECK (pay_method IN ('counter','paynow')),
  pay_status TEXT NOT NULL DEFAULT 'unpaid' CHECK (pay_status IN ('unpaid','claimed','paid')),
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','accepted','ready','collected','declined','cancelled')),
  ready_at INTEGER,
  ip TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS orders_cafe ON orders(cafe_id, created_at);
CREATE UNIQUE INDEX IF NOT EXISTS orders_token ON orders(token_hash);
ALTER TABLE bookings ADD COLUMN token_hash TEXT;
ALTER TABLE bookings ADD COLUMN code TEXT;
ALTER TABLE bookings ADD COLUMN day TEXT;
ALTER TABLE bookings ADD COLUMN time TEXT;
ALTER TABLE bookings ADD COLUMN source TEXT;
ALTER TABLE bookings ADD COLUMN ip TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS bookings_token ON bookings(token_hash);
