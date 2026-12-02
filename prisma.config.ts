import 'dotenv/config';
import { defineConfig } from 'prisma/config';

/**
 * Configuración del CLI de Prisma (Prisma 7).
 *
 * - El sitio usa DATABASE_URL (cadena pooled de Neon).
 * - Las migraciones usan DIRECT_URL (cadena directa), porque los comandos
 *   que modifican el esquema necesitan una conexión sin pooler.
 *
 * En un clon sin .env, `prisma generate` sigue funcionando; los comandos que
 * necesitan una base real muestran un error claro si la URL está vacía.
 */
const directUrl = process.env.DIRECT_URL ?? process.env.DATABASE_URL ?? '';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.js',
  },
  datasource: {
    url: directUrl,
  },
});
