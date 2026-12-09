-- Sign-ups from the website's "Get started" form, waiting for the hXe team.
CREATE TABLE IF NOT EXISTS signups (
  id TEXT PRIMARY KEY,
  cafe_name TEXT NOT NULL,
  contact_name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  plan TEXT NOT NULL DEFAULT 'starter',
  plan_text TEXT NOT NULL DEFAULT '',
  answers TEXT NOT NULL DEFAULT '[]',     -- JSON list of {title, lines}
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','approved','dismissed')),
  cafe_id TEXT REFERENCES cafes(id),
  ip TEXT,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS signups_status ON signups(status, created_at);
CREATE INDEX IF NOT EXISTS signups_ip ON signups(ip, created_at);
