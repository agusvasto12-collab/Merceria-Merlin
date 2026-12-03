/**
 * Consultas públicas del catálogo.
 *
 * Todas las funciones de este archivo aplican las mismas reglas:
 * - solo categorías visibles (y con el padre visible, si es subcategoría)
 * - solo productos visibles dentro de categorías visibles
 * - solo variantes visibles
 * - solo secciones y banners vigentes por fecha
 *
 * Las vistas nunca hablan con Prisma directamente: piden datos a este módulo.
 */

import { prisma } from '../lib/prisma.js';

const categoryCardSelect = {
  id: true,
  name: true,
  slug: true,
  description: true,
  icon: true,
  imageUrl: true,
  imageAlt: true,
  sortOrder: true,
};

// Una categoría es pública si está visible y, cuando es subcategoría,
// su categoría padre también está visible.
export const visibleCategoryFilter = {
  isVisible: true,
  OR: [{ parentId: null }, { parent: { is: { isVisible: true } } }],
};

// Un producto es público si está visible y su categoría también lo está.
export const visibleProductWhere = {
  isVisible: true,
  category: { is: visibleCategoryFilter },
};

// Datos mínimos para dibujar una tarjeta de producto.
const productCardInclude = {
  category: {
    select: {
      id: true,
      name: true,
      slug: true,
      icon: true,
      isVisible: true,
      parentId: true,
      parent: { select: { isVisible: true } },
    },
  },
  images: {
    // Las fotos generales siempre se muestran. Las de una variante,
    // solo si esa variante es visible. ProductImage no tiene isVisible propio.
    where: {
      OR: [{ variantId: null }, { variant: { is: { isVisible: true } } }],
    },
    orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    take: 1,
  },
  variants: {
    where: { isVisible: true },
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    select: {
      id: true,
      name: true,
      code: true,
      priceOverride: true,
      isVisible: true,
      sortOrder: true,
    },
  },
};

// Rango de fechas para contenido programado (banner y destacados).
export function activeNowFilter(now) {
  return {
    AND: [
      { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
      { OR: [{ endsAt: null }, { endsAt: { gte: now } }] },
    ],
  };
}

/**
 * Devuelve el producto tal como lo necesita una tarjeta, o null si no es
 * público. Se usa para filtrar relacionados que puedan estar ocultos.
 */
export function isPublicProduct(product) {
  if (!product?.isVisible) return false;
  if (!product.category?.isVisible) return false;
  if (product.category.parentId === null) return true;

  return product.category.parent?.isVisible === true;
}

/**
 * Categorías principales visibles con sus subcategorías visibles.
 * Se usa en el menú, el footer, el inicio y la página de categoría.
 */
export function getNavigationCategories() {
  return prisma.category.findMany({
    where: { isVisible: true, parentId: null },
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    select: {
      ...categoryCardSelect,
      children: {
        where: { isVisible: true },
        orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
        select: categoryCardSelect,
      },
    },
  });
}

/**
 * Busca una categoría visible por slug.
 * Devuelve null si no existe o si está oculta (o su padre lo está).
 */
export function getCategoryBySlug(slug) {
  return prisma.category.findFirst({
    where: { slug, ...visibleCategoryFilter },
    include: {
      parent: { select: { id: true, name: true, slug: true } },
      children: {
        where: { isVisible: true },
        orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
        select: categoryCardSelect,
      },
    },
  });
}

/**
 * Productos visibles de una categoría.
 * Si es una categoría principal, incluye también los de sus subcategorías.
 */
export function getProductsByCategory(category) {
  const categoryIds = [category.id, ...(category.children ?? []).map((child) => child.id)];

  return prisma.product.findMany({
    where: {
      ...visibleProductWhere,
      categoryId: { in: categoryIds },
    },
    orderBy: [{ name: 'asc' }],
    include: productCardInclude,
  });
}

/**
 * Producto visible por slug, con todo lo necesario para su página:
 * categoría y padre, fotos, variantes y relacionados.
 */
export function getProductBySlug(slug) {
  return prisma.product.findFirst({
    where: { slug, ...visibleProductWhere },
    include: {
      category: {
        include: {
          parent: { select: { id: true, name: true, slug: true } },
        },
      },
      images: {
        where: {
          OR: [{ variantId: null }, { variant: { is: { isVisible: true } } }],
        },
        orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
      },
      variants: {
        where: { isVisible: true },
        orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      },
      relatedTo: {
        orderBy: { sortOrder: 'asc' },
        include: {
          relatedProduct: { include: productCardInclude },
        },
      },
    },
  });
}

/**
 * Busca productos visibles por nombre, descripción, marca, tipo, material,
 * medida o nombre/código de variante. No distingue mayúsculas de minúsculas.
 */
export function searchProducts(query) {
  const contains = (value) => ({ contains: value, mode: 'insensitive' });

  return prisma.product.findMany({
    where: {
      ...visibleProductWhere,
      OR: [
        { name: contains(query) },
        { description: contains(query) },
        { brand: contains(query) },
        { productType: contains(query) },
        { material: contains(query) },
        { sizeLabel: contains(query) },
        {
          variants: {
            some: {
              isVisible: true,
              OR: [
                { name: contains(query) },
                { code: contains(query) },
              ],
            },
          },
        },
      ],
    },
    orderBy: [{ name: 'asc' }],
    take: 60,
    include: productCardInclude,
  });
}

/**
 * Secciones destacadas activas y vigentes, con sus productos visibles.
 * Las secciones sin productos visibles se descartan.
 */
export async function getActiveFeaturedSections() {
  const now = new Date();

  const sections = await prisma.featuredSection.findMany({
    where: { isActive: true, ...activeNowFilter(now) },
    orderBy: [{ sortOrder: 'asc' }, { title: 'asc' }],
    include: {
      products: {
        where: { product: { is: visibleProductWhere } },
        orderBy: { sortOrder: 'asc' },
        include: {
          product: { include: productCardInclude },
        },
      },
    },
  });

  return sections.filter((section) => section.products.length > 0);
}

/**
 * Banner activo y vigente. Si hay más de uno, gana el primero por orden.
 */
export function getActiveBanner() {
  const now = new Date();

  return prisma.homeBanner.findFirst({
    where: { isActive: true, ...activeNowFilter(now) },
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
  });
}
