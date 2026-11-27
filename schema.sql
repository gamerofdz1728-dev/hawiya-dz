CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  at INTEGER NOT NULL,
  status TEXT DEFAULT 'جديدة',
  data TEXT NOT NULL,
  logo TEXT
);
CREATE INDEX IF NOT EXISTS idx_orders_at ON orders(at DESC);
