/**
 * Consultas y escrituras de productos para el panel administrativo.
 *
 * El catálogo público solo muestra productos visibles dentro de categorías
 * visibles. El panel, en cambio, debe poder listar y editar también los
 * productos ocultos o los que dependen de una categoría oculta.
 *
 * El precio se guarda como Decimal(10,2). Las rutas lo validan y lo convierten
 * a una cadena decimal antes de llegar a este módulo.
 */

import { generateUniqueSlug, isUniqueConstraintError } from '../../lib/slug.js';
import { prisma } from '../../lib/prisma.js';
import { isPublicProduct } from '../catalog.js';

export const PRODUCTS_PAGE_SIZE = 20;

const productOrderBy = [{ name: 'asc' }, { id: 'asc' }];

const productListInclude = {
  category: {
    select: {
      id: true,
      name: true,
      slug: true,
      isVisible: true,
      parentId: true,
      parent: {
        select: {
          id: true,
          name: true,
          isVisible: true,
        },
      },
    },
  },
};

function normalizeSearch(value) {
  if (typeof value !== 'string') return '';
  return value.replace(/\s+/g, ' ').trim().slice(0, 140);
}

/**
 * Resuelve la categoría elegida y sus subcategorías directas.
 * El catálogo admite dos niveles, así que con los hijos alcanza.
 */
async function resolveCategoryIds(categoryId) {
  if (!categoryId) return null;

  const category = await prisma.category.findUnique({
    where: { id: categoryId },
    select: {
      id: true,
      children: {
        select: { id: true },
      },
    },
  });

  if (!category) return null;

  return [category.id, ...category.children.map((child) => child.id)];
}

/**
 * Listado paginado del panel.
 *
 * La búsqueda cubre nombre, marca, material y tipo de producto. La categoría
 * seleccionada incluye sus subcategorías. El filtro de visibilidad usa el
 * estado propio del producto, no la visibilidad efectiva en el sitio.
 */
export async function getProductList({
  search = '',
  categoryId = null,
  visibility = 'todas',
  page = 1,
} = {}) {
  const normalizedSearch = normalizeSearch(search);
  const filters = [];

  if (normalizedSearch) {
    const contains = { contains: normalizedSearch, mode: 'insensitive' };
    filters.push({
      OR: [
        { name: contains },
        { brand: contains },
        { material: contains },
        { productType: contains },
      ],
    });
  }

  const categoryIds = await resolveCategoryIds(categoryId);
  if (categoryIds) {
    filters.push({ categoryId: { in: categoryIds } });
  }

  if (visibility === 'visibles') {
    filters.push({ isVisible: true });
  } else if (visibility === 'ocultas') {
    filters.push({ isVisible: false });
  }

  const where = filters.length > 0 ? { AND: filters } : {};
  const total = await prisma.product.count({ where });
  const totalPages = Math.max(1, Math.ceil(total / PRODUCTS_PAGE_SIZE));
  const currentPage = Math.min(Math.max(1, Number(page) || 1), totalPages);
  const skip = (currentPage - 1) * PRODUCTS_PAGE_SIZE;

  const products = await prisma.product.findMany({
    where,
    orderBy: productOrderBy,
    skip,
    take: PRODUCTS_PAGE_SIZE,
    include: productListInclude,
  });

  return {
    products: products.map((product) => ({
      ...product,
      publiclyVisible: isPublicProduct(product),
    })),
    total,
    page: currentPage,
    totalPages,
    pageSize: PRODUCTS_PAGE_SIZE,
  };
}

/**
 * Producto con categoría, padre y conteos de relaciones.
 * Se usa para editar y para la confirmación de borrado.
 */
export async function getProductDetail(id) {
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      category: {
        select: {
          id: true,
          name: true,
          slug: true,
          isVisible: true,
          parentId: true,
          parent: {
            select: {
              id: true,
              name: true,
              isVisible: true,
            },
          },
        },
      },
      variants: {
        orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }, { id: 'asc' }],
        include: {
          _count: {
            select: { images: true },
          },
        },
      },
      _count: {
        select: {
          variants: true,
          images: true,
          relatedTo: true,
          relatedFrom: true,
          featuredIn: true,
        },
      },
    },
  });

  if (!product) return null;

  return {
    ...product,
    publiclyVisible: isPublicProduct(product),
  };
}

/** Datos mínimos para validar y alternar la visibilidad. */
export async function getProductBasic(id) {
  const product = await prisma.product.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      slug: true,
      isVisible: true,
      category: {
        select: {
          id: true,
          name: true,
          isVisible: true,
          parentId: true,
          parent: {
            select: {
              name: true,
              isVisible: true,
            },
          },
        },
      },
    },
  });

  if (!product) return null;

  return {
    ...product,
    publiclyVisible: isPublicProduct(product),
  };
}

const productWriteData = ({
  name,
  description,
  brand,
  productType,
  material,
  sizeLabel,
  weightGrams,
  recommendedNeedle,
  price,
  saleMode,
  categoryId,
  isVisible,
}) => ({
  name,
  description,
  brand,
  productType,
  material,
  sizeLabel,
  weightGrams,
  recommendedNeedle,
  price,
  saleMode,
  categoryId,
  isVisible,
});

/**
 * Crea un producto con un slug único.
 *
 * `generateUniqueSlug` consulta la base antes de escribir. Si otra alta usó el
 * mismo slug en el medio, Prisma devuelve P2002 y se reintenta.
 */
export async function createProduct(data) {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const slug = await generateUniqueSlug(
      data.name,
      async (candidate) => {
        const existing = await prisma.product.findUnique({
          where: { slug: candidate },
          select: { id: true },
        });
        return Boolean(existing);
      },
      { fallback: 'producto' },
    );

    try {
      return await prisma.product.create({
        data: {
          ...productWriteData(data),
          slug,
        },
      });
    } catch (error) {
      if (isUniqueConstraintError(error, 'slug') && attempt < 2) continue;
      throw error;
    }
  }

  throw new Error('No se pudo generar un slug único para el producto.');
}

/** Actualiza los campos básicos. El slug no cambia al renombrar. */
export function updateProduct(id, data) {
  return prisma.product.update({
    where: { id },
    data: productWriteData(data),
  });
}

/** Cambia la visibilidad de un producto. */
export function setProductVisibility(id, isVisible) {
  return prisma.product.update({
    where: { id },
    data: { isVisible },
  });
}

/**
 * Elimina un producto.
 *
 * Las variantes, fotografías, relaciones y apariciones en destacados se
 * eliminan en cascada según las reglas del esquema.
 */
export function deleteProduct(id) {
  return prisma.product.delete({ where: { id } });
}
