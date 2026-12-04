/**
 * Consultas y escrituras de variantes para el panel administrativo.
 *
 * Una variante siempre pertenece a un producto. El nombre es único dentro del
 * producto: la base lo garantiza para coincidencias exactas y acá se agrega una
 * comprobación sin distinguir mayúsculas de minúsculas.
 *
 * `priceOverride = null` significa que la variante hereda el precio base del
 * producto. Las rutas convierten el precio propio a una cadena decimal antes de
 * llegar a este módulo.
 */

import { normalizeLine } from './validation.js';
import { prisma } from '../../lib/prisma.js';

const variantOrderBy = [{ sortOrder: 'asc' }, { name: 'asc' }, { id: 'asc' }];

/** Datos mínimos del producto necesarios para administrar sus variantes. */
export function getProductForVariants(productId) {
  return prisma.product.findUnique({
    where: { id: productId },
    select: {
      id: true,
      name: true,
      price: true,
      saleMode: true,
      isVisible: true,
    },
  });
}

/** Variante concreta, validando que pertenezca al producto indicado. */
export function getVariantForProduct(productId, variantId) {
  return prisma.productVariant.findFirst({
    where: { id: variantId, productId },
    include: {
      _count: {
        select: { images: true },
      },
    },
  });
}

/**
 * Comprueba si el nombre ya existe dentro del producto.
 * Se comparan los textos normalizados y sin distinguir mayúsculas/minúsculas.
 */
export async function isVariantNameTaken(productId, name, excludeVariantId = null) {
  const normalizedName = normalizeLine(name);
  if (!normalizedName) return false;

  const existing = await prisma.productVariant.findFirst({
    where: {
      productId,
      name: { equals: normalizedName, mode: 'insensitive' },
      ...(excludeVariantId ? { id: { not: excludeVariantId } } : {}),
    },
    select: { id: true },
  });

  return Boolean(existing);
}

/** Devuelve el siguiente orden disponible al final de la lista. */
async function getNextSortOrder(productId) {
  const lastVariant = await prisma.productVariant.findFirst({
    where: { productId },
    orderBy: [{ sortOrder: 'desc' }, { id: 'desc' }],
    select: { sortOrder: true },
  });

  return (lastVariant?.sortOrder ?? 0) + 1;
}

/** Crea una variante al final del orden actual. */
export async function createVariant(productId, data) {
  const sortOrder = await getNextSortOrder(productId);

  return prisma.productVariant.create({
    data: {
      productId,
      name: data.name,
      code: data.code,
      priceOverride: data.priceOverride,
      isVisible: data.isVisible,
      sortOrder,
    },
  });
}

/** Actualiza los datos editables. El orden se cambia con `moveVariant`. */
export function updateVariant(variantId, data) {
  return prisma.productVariant.update({
    where: { id: variantId },
    data: {
      name: data.name,
      code: data.code,
      priceOverride: data.priceOverride,
      isVisible: data.isVisible,
    },
  });
}

/** Cambia la visibilidad individual de una variante. */
export function setVariantVisibility(variantId, isVisible) {
  return prisma.productVariant.update({
    where: { id: variantId },
    data: { isVisible },
  });
}

/** Elimina la variante. Sus fotografías se borran en cascada. */
export function deleteVariant(variantId) {
  return prisma.productVariant.delete({ where: { id: variantId } });
}

/**
 * Mueve una variante una posición hacia arriba o hacia abajo.
 *
 * Se leen todas las variantes ordenadas y se reescribe el orden completo dentro
 * de una transacción. Así no quedan órdenes repetidos ni huecos y el movimiento
 * es consistente aunque otras variantes compartan `sortOrder`.
 */
export function moveVariant(productId, variantId, direction) {
  return prisma.$transaction(async (transaction) => {
    const variants = await transaction.productVariant.findMany({
      where: { productId },
      orderBy: variantOrderBy,
      select: { id: true },
    });

    const currentIndex = variants.findIndex((variant) => variant.id === variantId);
    if (currentIndex === -1) return { moved: false, reason: 'missing' };

    const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    if (targetIndex < 0 || targetIndex >= variants.length) {
      return { moved: false, reason: 'edge' };
    }

    const reordered = [...variants];
    [reordered[currentIndex], reordered[targetIndex]] = [
      reordered[targetIndex],
      reordered[currentIndex],
    ];

    await Promise.all(
      reordered.map((variant, index) =>
        transaction.productVariant.update({
          where: { id: variant.id },
          data: { sortOrder: index + 1 },
        }),
      ),
    );

    return { moved: true, reason: null };
  });
}
