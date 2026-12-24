import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

const COOKIE = 'tobi_admin';
const WEEK = 60 * 60 * 24 * 7;
export const MIN_PASSWORD = 12;

const sha = (value) => createHash('sha256').update(value).digest();

export function isConfigured(env) {
  return Boolean(env.GITHUB_TOKEN) && (env.ADMIN_PASSWORD?.length ?? 0) >= MIN_PASSWORD;
}

export function passwordMatches(given, env) {
  return typeof given === 'string' && timingSafeEqual(sha(given), sha(env.ADMIN_PASSWORD));
}

// Keyed on both secrets, so changing either one signs every browser out.
function sign(expires, env) {
  const key = sha(`${env.GITHUB_TOKEN}\n${env.ADMIN_PASSWORD}`);
  return createHmac('sha256', key).update(`admin.${expires}`).digest('base64url');
}

export function sessionCookie(env, now = Date.now()) {
  const expires = Math.floor(now / 1000) + WEEK;
  return `${COOKIE}=${expires}.${sign(expires, env)}; Path=/api/admin; Max-Age=${WEEK}; HttpOnly; Secure; SameSite=Strict`;
}

export const clearedCookie = `${COOKIE}=; Path=/api/admin; Max-Age=0; HttpOnly; Secure; SameSite=Strict`;

export function isSignedIn(request, env, now = Date.now()) {
  if (!isConfigured(env)) return false;
  const match = (request.headers.get('cookie') ?? '').match(new RegExp(`(?:^|;\\s*)${COOKIE}=(\\d+)\\.([\\w-]+)`));
  if (!match || Number(match[1]) * 1000 < now) return false;
  return timingSafeEqual(sha(match[2]), sha(sign(match[1], env)));
}

/** Browsers send Origin on every write. Refuse one that comes from another site. */
export function isSameOrigin(request) {
  const origin = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host') ?? new URL(request.url).host;
  try {
    return Boolean(origin) && new URL(origin).host === host;
  } catch {
    return false;
  }
}
