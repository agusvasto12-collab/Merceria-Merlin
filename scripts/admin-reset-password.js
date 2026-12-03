/**
 * Cambio de contraseña del administrador.
 *
 * Se ejecuta con: npm run admin:password
 *
 * Pide la contraseña nueva de forma oculta, la guarda como hash scrypt y
 * revoca todas las sesiones abiertas del panel.
 */

import { prisma } from '../src/lib/prisma.js';
import {
  hashPassword,
  normalizeEmail,
  validatePassword,
} from '../src/lib/password.js';
import { createPrompt } from './lib/prompt.js';

const prompt = createPrompt();

function showError(message) {
  console.error('');
  console.error(`  Error: ${message}`);
  console.error('');
  process.exitCode = 1;
}

async function main() {
  console.log('');
  console.log('  Merlin — cambio de contraseña del administrador');
  console.log('');

  const admins = await prisma.adminUser.findMany({
    orderBy: { id: 'asc' },
    select: { id: true, name: true, email: true },
  });

  if (admins.length === 0) {
    showError('No hay ninguna cuenta administradora. Creala con "npm run admin:create".');
    return;
  }

  let admin = admins[0];

  if (admins.length > 1) {
    const email = normalizeEmail(await prompt.ask('  Email del administrador: '));
    const found = admins.find((item) => item.email === email);
    if (!found) throw new Error('No existe un administrador con ese email.');
    admin = found;
  } else {
    console.log(`  Cuenta: ${admin.name} <${admin.email}>`);
  }

  const password = await prompt.askHidden('  Nueva contraseña: ');
  const passwordProblem = validatePassword(password, { email: admin.email, name: admin.name });
  if (passwordProblem) throw new Error(passwordProblem);

  const confirmation = await prompt.askHidden('  Repetí la nueva contraseña: ');
  if (password !== confirmation) throw new Error('Las contraseñas no coinciden.');

  const passwordHash = await hashPassword(password);

  await prisma.$transaction([
    prisma.adminUser.update({ where: { id: admin.id }, data: { passwordHash } }),
    prisma.session.deleteMany(),
  ]);

  console.log('');
  console.log(`  Contraseña actualizada para ${admin.name} <${admin.email}>.`);
  console.log('  Se cerraron todas las sesiones abiertas del panel.');
  console.log('');
}

main()
  .catch((error) => {
    showError(error instanceof Error ? error.message : String(error));
  })
  .finally(async () => {
    prompt.close();
    await prisma.$disconnect();
  });
