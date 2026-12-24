-- Every publish adds a row, so older versions can be brought back.
CREATE TABLE IF NOT EXISTS versions (id INTEGER PRIMARY KEY, projects TEXT NOT NULL, saved_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, expires INTEGER NOT NULL);
-- 'password' holds { salt, hash }. 'setup' holds { hash, expires } for a one-time link. 'attempts' holds { count, since }.
CREATE TABLE IF NOT EXISTS settings (name TEXT PRIMARY KEY, value TEXT NOT NULL);
