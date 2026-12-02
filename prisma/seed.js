import { env } from '../src/config/env.js';
import { prisma } from '../src/lib/prisma.js';
import { seedDemoData } from './seed-data.js';

/**
 * Carga los datos ficticios de la etapa 2.
 *
 * Se ejecuta con: npm run db:seed
 *
 * En producción está bloqueado por defecto para no cargar productos de
 * demostración en la base real. Si alguna vez hiciera falta, se habilita
 * explícitamente con SEED_DEMO=true.
 */
async function main() {
  if (env.isProd && process.env.SEED_DEMO !== 'true') {
    throw new Error(
      'El seed de demostración está bloqueado en producción. Usá SEED_DEMO=true solo si es intencional.',
    );
  }

  const summary = await seedDemoData(prisma);

  console.log('');
  console.log('  Seed de demostración cargado');
  console.log(`  Categorías: ${summary.categories}`);
  console.log(`  Productos: ${summary.products}`);
  console.log(`  Variantes: ${summary.variants}`);
  console.log(`  Fotografías: ${summary.images}`);
  console.log(`  Relacionados: ${summary.relatedProducts}`);
  console.log(`  Secciones destacadas: ${summary.featuredSections}`);
  console.log(`  Banners: ${summary.banners}`);
  console.log('');
}

main()
  .catch((error) => {
    console.error('');
    console.error('  No se pudo cargar el seed:', error.message);
    console.error('');
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
