const ROUNDS = 600_000;
const hex = (bytes) => [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');

export const MIN_PASSWORD = 12;
export const newSalt = () => hex(crypto.getRandomValues(new Uint8Array(16)));

/** Turns the password into a key that is slow to guess. Only this key leaves the browser. */
export async function passwordKey(password, salt) {
  const encode = (text) => new TextEncoder().encode(text);
  const material = await crypto.subtle.importKey('raw', encode(password), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: encode(salt), iterations: ROUNDS }, material, 256));
}
