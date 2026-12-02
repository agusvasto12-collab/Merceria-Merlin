import { PrismaNeon } from '@prisma/adapter-neon';

import { env } from '../config/env.js';
import { PrismaClient } from '../generated/prisma/client.ts';

/**
 * Cliente único de Prisma para toda la aplicación.
 *
 * Usa el adaptador oficial de Neon y la cadena "pooled" (DATABASE_URL).
 * El cliente se genera con `npm run db:generate` y no se versiona.
 */
if (!env.databaseUrl) {
  throw new Error(
    'Falta DATABASE_URL. Copiá la cadena pooled de Neon en tu archivo .env antes de usar la base de datos.',
  );
}

const globalForPrisma = globalThis;

function createClient() {
  const adapter = new PrismaNeon({ connectionString: env.databaseUrl });
  return new PrismaClient({ adapter });
}

// En desarrollo, `node --watch`/tsx puede recargar el módulo: reutilizamos
// el mismo cliente para no abrir conexiones nuevas en cada recarga.
export const prisma = globalForPrisma.__merlinPrisma ?? createClient();

if (!env.isProd) {
  globalForPrisma.__merlinPrisma = prisma;
}
