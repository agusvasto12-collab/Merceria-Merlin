/**
 * Consultas y escrituras de categorías para el panel administrativo.
 *
 * Las categorías tienen como máximo dos niveles:
 * - nivel 1: categoría principal (`parentId = null`)
 * - nivel 2: subcategoría (`parentId` apunta a una principal)
 *
 * La profundidad se valida en la aplicación porque el esquema solo tiene una
 * relación autorreferenciada. Las consultas de este módulo preparan el árbol,
 * las opciones de padre y el uso de cada categoría antes de borrarla.
 */

import { generateUniqueSlug, isUniqueConstraintError } from '../../lib/slug.js';
import { prisma } from '../../lib/prisma.js';

const CATEGORY_ICON_LABELS = Object.freeze({
  '': 'Sin ícono (se usa el de lanas)',
  lanas: 'Lanas y ovillos',
  hilos: 'Hilos',
  agujas: 'Agujas y palillos',
  botones: 'Botones',
  cintas: 'Cintas y elásticos',
  accesorios: 'Accesorios',
  sparkles: 'Destacados',
  tag: 'Etiqueta',
  box: 'Caja',
  image: 'Imagen',
});

const CATEGORY_ICON_VALUES = Object.freeze(
  Object.keys(CATEGORY_ICON_LABELS).filter((value) => value !== ''),
);

const categoryOrderBy = [{ sortOrder: 'asc' }, { name: 'asc' }];

const categoryListInclude = {
  _count: {
    select: {
      products: true,
      children: true,
    },
  },
};

/**
 * Devuelve las opciones de ícono para el formulario.
 * Si la categoría ya tiene un ícono desconocido, se conserva como opción.
 */
export function getCategoryIconOptions(currentIcon = '') {
  const options = Object.entries(CATEGORY_ICON_LABELS).map(([value, label]) => ({
    value,
    label,
  }));

  if (currentIcon && !CATEGORY_ICON_VALUES.includes(currentIcon)) {
    options.push({ value: currentIcon, label: `${currentIcon} (actual)` });
  }

  return options;
}

/** Indica si un ícono es válido para una categoría. */
export function isCategoryIconAllowed(icon, currentIcon = '') {
  if (!icon) return true;
  return CATEGORY_ICON_VALUES.includes(icon) || icon === currentIcon;
}

/** Árbol de categorías de dos niveles con conteos y estado público. */
export async function getCategoryTree() {
  const rows = await prisma.category.findMany({
    orderBy: categoryOrderBy,
    include: categoryListInclude,
  });

  const nodes = rows.map((row) => ({ ...row, children: [] }));
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const roots = [];

  for (const node of nodes) {
    if (node.parentId === null || !byId.has(node.parentId)) {
      roots.push(node);
      continue;
    }

    const parent = byId.get(node.parentId);
    // Los datos válidos tienen dos niveles. Si existiera un registro más
    // profundo, se muestra junto a su padre directo para no ocultarlo.
    parent.children.push(node);
  }

  for (const root of roots) {
    root.children.sort(
      (left, right) => left.sortOrder - right.sortOrder || left.name.localeCompare(right.name),
    );
    root.publiclyVisible = root.isVisible;
    for (const child of root.children) {
      child.publiclyVisible = child.isVisible && root.isVisible;
    }
  }

  return roots;
}

/**
 * Trae una categoría con su padre, sus subcategorías y sus productos.
 * Se usa para editar y para la confirmación de borrado.
 */
export function getCategoryDetail(id) {
  return prisma.category.findUnique({
    where: { id },
    include: {
      parent: {
        select: { id: true, name: true, slug: true, isVisible: true },
      },
      children: {
        orderBy: categoryOrderBy,
        select: { id: true, name: true, slug: true, isVisible: true },
      },
      products: {
        orderBy: { name: 'asc' },
        select: { id: true, name: true, slug: true, isVisible: true },
      },
    },
  });
}

/**
 * Categorías principales que pueden elegirse como padre.
 * Se excluye la categoría que se está editando para evitar ciclos.
 */
export function getCategoryParentOptions(excludeId = null) {
  return prisma.category.findMany({
    where: {
      parentId: null,
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
    orderBy: categoryOrderBy,
    select: { id: true, name: true, slug: true },
  });
}

/** Indica si una categoría se puede borrar sin romper el catálogo. */
export function canDeleteCategory(detail) {
  return Boolean(detail) && detail.children.length === 0 && detail.products.length === 0;
}

/** Datos mínimos para validar el padre elegido. */
export function getCategoryParentById(id) {
  return prisma.category.findUnique({
    where: { id },
    select: { id: true, parentId: true, name: true },
  });
}

/** Datos mínimos para alternar la visibilidad. */
export function getCategoryBasic(id) {
  return prisma.category.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      isVisible: true,
      parentId: true,
      parent: { select: { name: true, isVisible: true } },
    },
  });
}

/**
 * Crea una categoría con un slug único.
 *
 * `generateUniqueSlug` consulta la base antes de escribir. Si otra alta usó el
 * mismo slug en el medio, Prisma devuelve P2002 y se reintenta.
 */
export async function createCategory({
  name,
  description,
  icon,
  parentId,
  sortOrder,
  isVisible,
}) {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const slug = await generateUniqueSlug(
      name,
      async (candidate) => {
        const existing = await prisma.category.findUnique({
          where: { slug: candidate },
          select: { id: true },
        });
        return Boolean(existing);
      },
      { fallback: 'categoria' },
    );

    try {
      return await prisma.category.create({
        data: {
          name,
          slug,
          description,
          icon,
          parentId,
          sortOrder,
          isVisible,
        },
      });
    } catch (error) {
      if (isUniqueConstraintError(error, 'slug') && attempt < 2) continue;
      throw error;
    }
  }

  throw new Error('No se pudo generar un slug único para la categoría.');
}

/** Actualiza solo los campos editables. El slug no cambia al renombrar. */
export function updateCategory(
  id,
  { name, description, icon, parentId, sortOrder, isVisible },
) {
  return prisma.category.update({
    where: { id },
    data: {
      name,
      description,
      icon,
      parentId,
      sortOrder,
      isVisible,
    },
  });
}

/** Cambia la visibilidad de una categoría. */
export function setCategoryVisibility(id, isVisible) {
  return prisma.category.update({
    where: { id },
    data: { isVisible },
  });
}

/** Elimina una categoría. La base bloquea el borrado si tiene relaciones. */
export function deleteCategory(id) {
  return prisma.category.delete({ where: { id } });
}
