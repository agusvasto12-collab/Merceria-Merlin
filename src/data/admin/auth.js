/**
 * Autenticación del administrador.
 *
 * Para no revelar si un email existe, cuando no hay coincidencia se verifica
 * la contraseña contra un hash ficticio. Así el tiempo de respuesta es similar
 * al de un email real con contraseña incorrecta.
 */

import { randomBytes } from 'node:crypto';

import { hashPassword, verifyPassword } from '../../lib/password.js';
import { prisma } from '../../lib/prisma.js';

let dummyHashPromise;

function getDummyHash() {
  dummyHashPromise ??= hashPassword(randomBytes(32).toString('hex'));
  return dummyHashPromise;
}

/**
 * Devuelve los datos públicos del administrador si las credenciales son
 * correctas y la cuenta está activa. En cualquier otro caso devuelve null.
 *
 * @param {string} email email ya normalizado
 * @param {string} password
 */
export async function authenticateAdmin(email, password) {
  const admin = await prisma.adminUser.findUnique({
    where: { email },
    select: {
      id: true,
      name: true,
      email: true,
      passwordHash: true,
      isActive: true,
    },
  });

  if (!admin) {
    await verifyPassword(password, await getDummyHash());
    return null;
  }

  const passwordIsValid = await verifyPassword(password, admin.passwordHash);
  if (!passwordIsValid || !admin.isActive) return null;

  return {
    id: admin.id,
    name: admin.name,
    email: admin.email,
  };
}
