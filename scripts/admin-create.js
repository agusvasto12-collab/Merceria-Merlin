/**
 * Alta de la cuenta administradora.
 *
 * Se ejecuta con: npm run admin:create
 *
 * Se niega a crear una segunda cuenta. La contraseña se pide de forma oculta,
 * se valida y se guarda solo como hash scrypt. No hay credenciales por defecto
 * ni creación automática desde el seed.
 */

import { prisma } from '../src/lib/prisma.js';
import {
  hashPassword,
  isValidEmail,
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
  console.log('  Merlin — alta del administrador');
  console.log('  Se creará la única cuenta del panel administrativo.');
  console.log('');

  const existing = await prisma.adminUser.count();
  if (existing > 0) {
    showError(
      'Ya existe una cuenta administradora. Usá "npm run admin:password" para cambiar la contraseña.',
    );
    return;
  }

  const name = (await prompt.ask('  Nombre: ')).trim();
  if (name.length < 2) throw new Error('El nombre debe tener al menos 2 caracteres.');
  if (name.length > 80) throw new Error('El nombre no puede superar los 80 caracteres.');

  const email = normalizeEmail(await prompt.ask('  Email: '));
  if (!isValidEmail(email)) throw new Error('El email no tiene un formato válido.');

  const password = await prompt.askHidden('  Contraseña: ');
  const passwordProblem = validatePassword(password, { email, name });
  if (passwordProblem) throw new Error(passwordProblem);

  const confirmation = await prompt.askHidden('  Repetí la contraseña: ');
  if (password !== confirmation) throw new Error('Las contraseñas no coinciden.');

  const passwordHash = await hashPassword(password);

  const admin = await prisma.adminUser.create({
    data: { name, email, passwordHash },
    select: { id: true, name: true, email: true },
  });

  console.log('');
  console.log(`  Cuenta creada: ${admin.name} <${admin.email}>`);
  console.log('  Guardá la contraseña en un lugar seguro: no se puede recuperar desde la base.');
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
