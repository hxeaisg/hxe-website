-- hXe platform database (Cloudflare D1). Every café-owned row carries cafe_id,
-- and every owner/staff query in the worker filters by the logged-in user's cafe_id.

CREATE TABLE IF NOT EXISTS cafes (
  id TEXT PRIMARY KEY,                 -- random id
  slug TEXT NOT NULL UNIQUE,           -- used in links, e.g. /c/pandan-co
  name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'setup' CHECK (status IN ('setup','pilot','active','paused')),
  plan TEXT NOT NULL DEFAULT 'starter',
  addons TEXT NOT NULL DEFAULT '[]',   -- JSON list of add-on keys
  info TEXT NOT NULL DEFAULT '{}',     -- JSON: hours, address, menu, FAQs, policies (what the assistant answers from)
  theme TEXT NOT NULL DEFAULT '{}',    -- JSON: design studio choices
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  name TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL CHECK (role IN ('admin','owner','staff')),
  cafe_id TEXT REFERENCES cafes(id),   -- NULL only for admins
  pw_hash TEXT,                        -- PBKDF2; NULL until the invite is accepted
  totp_secret TEXT,                    -- base32; required for admins
  disabled INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  last_login_at INTEGER,
  CHECK ((role = 'admin' AND cafe_id IS NULL) OR (role <> 'admin' AND cafe_id IS NOT NULL))
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,         -- SHA-256 of the cookie value; the raw token is never stored
  user_id TEXT NOT NULL REFERENCES users(id),
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  ip TEXT
);
CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id);

CREATE TABLE IF NOT EXISTS invites (
  token_hash TEXT PRIMARY KEY,         -- SHA-256 of the link token
  user_id TEXT NOT NULL REFERENCES users(id),
  purpose TEXT NOT NULL CHECK (purpose IN ('invite','reset')),
  expires_at INTEGER NOT NULL,
  used_at INTEGER
);

CREATE TABLE IF NOT EXISTS login_attempts (
  key TEXT NOT NULL,                   -- 'email:<email>' or 'ip:<ip>'
  at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS login_attempts_key ON login_attempts(key, at);

CREATE TABLE IF NOT EXISTS chats (
  id TEXT PRIMARY KEY,
  cafe_id TEXT NOT NULL REFERENCES cafes(id),
  channel TEXT NOT NULL DEFAULT 'web',
  started_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS chats_cafe ON chats(cafe_id, started_at);

CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  chat_id TEXT NOT NULL REFERENCES chats(id),
  cafe_id TEXT NOT NULL REFERENCES cafes(id),
  role TEXT NOT NULL CHECK (role IN ('user','assistant','staff')),
  content TEXT NOT NULL,
  topic TEXT,
  handoff INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS messages_cafe ON messages(cafe_id, created_at);

CREATE TABLE IF NOT EXISTS bookings (
  id TEXT PRIMARY KEY,
  cafe_id TEXT NOT NULL REFERENCES cafes(id),
  name TEXT NOT NULL,
  contact TEXT NOT NULL,
  party INTEGER NOT NULL,
  at_text TEXT NOT NULL,               -- day and time as the customer gave it
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','confirmed','declined','cancelled','no_show','done')),
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS bookings_cafe ON bookings(cafe_id, created_at);

CREATE TABLE IF NOT EXISTS audit (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT,
  cafe_id TEXT,
  action TEXT NOT NULL,
  detail TEXT,
  at INTEGER NOT NULL
);
