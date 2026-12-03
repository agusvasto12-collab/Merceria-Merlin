/**
 * Conteos del dashboard administrativo.
 *
 * Todos los valores salen de Neon en el momento de abrir el panel. Se reutilizan
 * los mismos filtros de visibilidad y vigencia que usa el catálogo público para
 * que los números coincidan con lo que ve una persona en el sitio.
 */

import { prisma } from '../../lib/prisma.js';
import {
  activeNowFilter,
  visibleCategoryFilter,
  visibleProductWhere,
} from '../catalog.js';

/**
 * @returns {Promise<{
 *   products: { total: number, visible: number },
 *   categories: { total: number, visible: number },
 *   variants: { total: number, visible: number },
 *   featuredSections: { total: number, active: number },
 * }>}
 */
export async function getDashboardSummary() {
  const now = new Date();

  const [
    productsTotal,
    productsVisible,
    categoriesTotal,
    categoriesVisible,
    variantsTotal,
    variantsVisible,
    featuredTotal,
    featuredActive,
  ] = await Promise.all([
    prisma.product.count(),
    prisma.product.count({ where: visibleProductWhere }),
    prisma.category.count(),
    prisma.category.count({ where: visibleCategoryFilter }),
    prisma.productVariant.count(),
    prisma.productVariant.count({ where: { isVisible: true } }),
    prisma.featuredSection.count(),
    prisma.featuredSection.count({
      where: { isActive: true, ...activeNowFilter(now) },
    }),
  ]);

  return {
    products: { total: productsTotal, visible: productsVisible },
    categories: { total: categoriesTotal, visible: categoriesVisible },
    variants: { total: variantsTotal, visible: variantsVisible },
    featuredSections: { total: featuredTotal, active: featuredActive },
  };
}
