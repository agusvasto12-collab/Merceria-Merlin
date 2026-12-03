/**
 * Hash y verificación de contraseñas del administrador.
 *
 * Usa `scrypt`, incluido en Node, con una sal aleatoria por contraseña y
 * comparación en tiempo constante. El formato guardado en `AdminUser.passwordHash`
 * es autodescriptivo, para poder subir los parámetros en el futuro sin romper
 * las contraseñas existentes:
 *
 *   scrypt$<N>$<r>$<p>$<sal en base64url>$<hash en base64url>
 *
 * Nunca se guarda ni se registra la contraseña en texto plano.
 */

import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(scryptCallback);

const HASH_ALGORITHM = 'scrypt';
const SCRYPT_N = 32768;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const KEY_LENGTH = 64;
const SALT_BYTES = 16;
const MAX_N = 2 ** 20;
const MAX_R = 32;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const WEAK_PASSWORDS = new Set([
  '123456789012',
  'administrador',
  'administrator',
  'contraseña123',
  'merlin123456',
  'password1234',
  'qwertyuiop12',
]);

/** Largo mínimo de la contraseña del panel. */
export const PASSWORD_MIN_LENGTH = 12;
/** Largo máximo aceptado, para evitar entradas absurdas. */
export const PASSWORD_MAX_LENGTH = 200;

/** Pasa el email a minúsculas y quita espacios de los extremos. */
export function normalizeEmail(value) {
  return String(value ?? '').trim().toLowerCase();
}

/** Indica si el email tiene una forma válida. */
export function isValidEmail(value) {
  const email = normalizeEmail(value);
  return email.length <= 254 && EMAIL_PATTERN.test(email);
}

/**
 * Valida una contraseña nueva. Devuelve un mensaje de error o `null` si está bien.
 *
 * Se pide largo mínimo, al menos una letra y un número, y que no sea igual al
 * nombre o al email del administrador.
 */
export function validatePassword(password, { email = '', name = '' } = {}) {
  if (typeof password !== 'string' || password.length === 0) {
    return 'La contraseña no puede estar vacía.';
  }

  if (password.length < PASSWORD_MIN_LENGTH) {
    return `La contraseña debe tener al menos ${PASSWORD_MIN_LENGTH} caracteres.`;
  }

  if (password.length > PASSWORD_MAX_LENGTH) {
    return `La contraseña no puede superar los ${PASSWORD_MAX_LENGTH} caracteres.`;
  }

  if (!/[a-zA-Z]/.test(password) || !/\d/.test(password)) {
    return 'La contraseña debe incluir al menos una letra y un número.';
  }

  const lower = password.toLowerCase();

  if (WEAK_PASSWORDS.has(lower)) {
    return 'Esa contraseña es demasiado común. Elegí otra.';
  }

  if (lower === normalizeEmail(email) || lower === String(name).trim().toLowerCase()) {
    return 'La contraseña no puede ser igual al nombre ni al email.';
  }

  return null;
}

function scryptOptions({ N, r, p }) {
  return { N, r, p, maxmem: 128 * N * r * 2 };
}

/**
 * Genera el hash de una contraseña con una sal nueva.
 * @param {string} password
 * @returns {Promise<string>}
 */
export async function hashPassword(password) {
  if (typeof password !== 'string' || password.length === 0) {
    throw new Error('La contraseña a hashear no puede estar vacía.');
  }

  const salt = randomBytes(SALT_BYTES);
  const derived = await scrypt(password.normalize('NFKC'), salt, KEY_LENGTH, scryptOptions({
    N: SCRYPT_N,
    r: SCRYPT_R,
    p: SCRYPT_P,
  }));

  return [
    HASH_ALGORITHM,
    SCRYPT_N,
    SCRYPT_R,
    SCRYPT_P,
    salt.toString('base64url'),
    derived.toString('base64url'),
  ].join('$');
}

function parseHash(storedHash) {
  if (typeof storedHash !== 'string') return null;

  const parts = storedHash.split('$');
  if (parts.length !== 6 || parts[0] !== HASH_ALGORITHM) return null;

  const N = Number(parts[1]);
  const r = Number(parts[2]);
  const p = Number(parts[3]);
  if (![N, r, p].every(Number.isInteger) || N < 2 || N > MAX_N || r < 1 || r > MAX_R || p < 1) {
    return null;
  }

  const salt = Buffer.from(parts[4], 'base64url');
  const hash = Buffer.from(parts[5], 'base64url');
  if (salt.length < SALT_BYTES || hash.length < 16) return null;

  return { N, r, p, salt, hash };
}

/**
 * Compara una contraseña con el hash guardado, en tiempo constante.
 * Devuelve `false` ante cualquier hash inválido o error de lectura.
 * @param {string} password
 * @param {string} storedHash
 * @returns {Promise<boolean>}
 */
export async function verifyPassword(password, storedHash) {
  const parsed = parseHash(storedHash);
  if (!parsed || typeof password !== 'string' || password.length === 0) return false;

  try {
    const derived = await scrypt(
      password.normalize('NFKC'),
      parsed.salt,
      parsed.hash.length,
      scryptOptions(parsed),
    );

    return timingSafeEqual(derived, parsed.hash);
  } catch {
    return false;
  }
}
