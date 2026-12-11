-- Customer ratings on finished orders
ALTER TABLE orders ADD COLUMN rating INTEGER;
ALTER TABLE orders ADD COLUMN feedback TEXT;
ALTER TABLE orders ADD COLUMN rated_at INTEGER;
