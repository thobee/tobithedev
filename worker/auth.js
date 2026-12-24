const COOKIE = 'tobi_admin';
const WEEK = 60 * 60 * 24 * 7;
const MINUTE = 60;
const MAX_ATTEMPTS = 10;
const KEY = /^[0-9a-f]{64}$/;
const SALT = /^[0-9a-f]{32}$/;

const hex = (bytes) => [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');
export const sha256 = async (text) => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
const seconds = (now) => Math.floor(now / 1000);

function same(a, b) {
  if (a.length !== b.length) return false;
  let difference = 0;
  for (let i = 0; i < a.length; i += 1) difference |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return difference === 0;
}

async function setting(db, name) {
  const row = await db.prepare('SELECT value FROM settings WHERE name = ?1').bind(name).first();
  return row && JSON.parse(row.value);
}
const save = (db, name, value) => db
  .prepare('INSERT INTO settings (name, value) VALUES (?1, ?2) ON CONFLICT (name) DO UPDATE SET value = ?2')
  .bind(name, JSON.stringify(value));

const cookieOf = (request) => request.headers.get('cookie')?.match(new RegExp(`(?:^|;\\s*)${COOKIE}=([0-9a-f]{64})(?:;|$)`))?.[1];
const setCookie = (value, age) => `${COOKIE}=${value}; Path=/api/admin; Max-Age=${age}; HttpOnly; Secure; SameSite=Strict`;
export const clearedCookie = setCookie('', 0);

export async function isSignedIn(request, db, now = Date.now()) {
  const token = cookieOf(request);
  if (!token) return false;
  const row = await db.prepare('SELECT expires FROM sessions WHERE token_hash = ?1').bind(await sha256(token)).first();
  return Boolean(row) && row.expires > seconds(now);
}

async function startSession(db, now) {
  const token = hex(crypto.getRandomValues(new Uint8Array(32)));
  await db.batch([
    db.prepare('DELETE FROM sessions WHERE expires <= ?1').bind(seconds(now)),
    db.prepare('INSERT INTO sessions (token_hash, expires) VALUES (?1, ?2)').bind(await sha256(token), seconds(now) + WEEK),
  ]);
  return setCookie(token, WEEK);
}

export async function endSession(request, db) {
  const token = cookieOf(request);
  if (token) await db.prepare('DELETE FROM sessions WHERE token_hash = ?1').bind(await sha256(token)).run();
}

export const passwordSalt = async (db) => (await setting(db, 'password'))?.salt ?? null;

/** Counts tries, so nobody can guess quickly. Returns false once there were too many in the last minute. */
async function mayTry(db, now) {
  const row = await db.prepare(`
    INSERT INTO settings (name, value) VALUES ('attempts', json_object('count', 1, 'since', ?1))
    ON CONFLICT (name) DO UPDATE SET value = CASE
      WHEN json_extract(value, '$.since') <= ?1 - ${MINUTE} THEN json_object('count', 1, 'since', ?1)
      ELSE json_set(value, '$.count', json_extract(value, '$.count') + 1) END
    RETURNING json_extract(value, '$.count') AS count`).bind(seconds(now)).first();
  return row.count <= MAX_ATTEMPTS;
}

// The browser stretches the password (PBKDF2, see src/admin/password.js) and sends the result as `key`.
// Only a hash of that key is stored, so the password itself never reaches the server.
export async function signIn(db, { key }, now = Date.now()) {
  if (!(await mayTry(db, now))) return { status: 429, error: 'Too many tries. Wait a minute, then try again.' };
  const password = await setting(db, 'password');
  if (!password || typeof key !== 'string' || !KEY.test(key) || !same(await sha256(key), password.hash)) {
    return { status: 401, error: 'That password is not right.' };
  }
  return { cookie: await startSession(db, now) };
}

/** Sets the password from a one-time setup link, and signs every other browser out. */
export async function setPassword(db, { code, key, salt }, now = Date.now()) {
  if (!(await mayTry(db, now))) return { status: 429, error: 'Too many tries. Wait a minute, then try again.' };
  const setup = await setting(db, 'setup');
  if (!setup || setup.expires <= seconds(now) || typeof code !== 'string' || !same(await sha256(code), setup.hash)) {
    return { status: 403, error: 'This setup link has been used or has expired. Ask for a new one.' };
  }
  if (typeof key !== 'string' || !KEY.test(key) || typeof salt !== 'string' || !SALT.test(salt)) {
    return { status: 400, error: 'Something went wrong. Reload the page and try again.' };
  }
  // Only the request that removes the code may go on, so a link works once.
  const used = await db.prepare("DELETE FROM settings WHERE name = 'setup' AND value = ?1").bind(JSON.stringify(setup)).run();
  if (used.meta.changes !== 1) return { status: 403, error: 'This setup link has been used. Ask for a new one.' };
  await db.batch([
    save(db, 'password', { salt, hash: await sha256(key) }),
    db.prepare('DELETE FROM sessions'),
  ]);
  return { cookie: await startSession(db, now) };
}

/** Browsers send Origin on every write. Refuse one that comes from another site. */
export function isSameOrigin(request, env) {
  const hosts = [env.SITE_HOST, request.headers.get('x-forwarded-host'), request.headers.get('host')];
  try {
    return hosts.includes(new URL(request.headers.get('origin')).host);
  } catch {
    return false;
  }
}
