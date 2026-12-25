import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

const schema = readFileSync(new URL('../worker/schema.sql', import.meta.url), 'utf8');

/** Stands in for Cloudflare in tests and `npm run dev`: real SQLite for D1, a Map for KV. Nothing is kept. */
export function fakeCloudflare({ SITE_HOST = 'tobithedev.vercel.app' } = {}) {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(schema);
  const prepare = (sql, values = []) => ({
    bind: (...next) => prepare(sql, next),
    first: async () => sqlite.prepare(sql).get(...values) ?? null,
    all: async () => ({ results: sqlite.prepare(sql).all(...values) }),
    run: async () => ({ meta: { changes: Number(sqlite.prepare(sql).run(...values).changes) } }),
  });
  const pictures = new Map();
  return {
    SITE_HOST,
    DB: { prepare, batch: async (all) => { for (const s of all) await s.run(); } },
    PICTURES: {
      get: async (key) => pictures.get(key) ?? null,
      put: async (key, value) => { pictures.set(key, value); },
    },
    pictures,
    sqlite,
  };
}
