CREATE TABLE replies (
  id TEXT PRIMARY KEY,
  credential_hash TEXT NOT NULL,
  attendance TEXT NOT NULL CHECK(attendance IN ('accept','decline')),
  name TEXT NOT NULL, phone TEXT NOT NULL, diet TEXT NOT NULL, message TEXT NOT NULL,
  revision INTEGER NOT NULL DEFAULT 1, last_operation TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE request_limits (bucket TEXT PRIMARY KEY, expires INTEGER NOT NULL, hits INTEGER NOT NULL);
PRAGMA user_version = 1;
