-- Every publish adds a row, so older versions can be brought back.
CREATE TABLE IF NOT EXISTS versions (id INTEGER PRIMARY KEY, projects TEXT NOT NULL, saved_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, expires INTEGER NOT NULL);
-- 'password' holds { salt, hash }. 'setup' holds { hash, expires } for a one-time link. 'attempts' holds { count, since }.
CREATE TABLE IF NOT EXISTS settings (name TEXT PRIMARY KEY, value TEXT NOT NULL);
-- One row per blog post. 'version' goes up on every save, so two open tabs cannot overwrite each other.
CREATE TABLE IF NOT EXISTS posts (slug TEXT PRIMARY KEY, post TEXT NOT NULL, draft INTEGER NOT NULL, published TEXT, updated TEXT NOT NULL, version INTEGER NOT NULL);
