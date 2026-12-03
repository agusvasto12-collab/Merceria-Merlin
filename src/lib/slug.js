/**
 * Generación y unicidad de slugs.
 *
 * Los slugs se usan en las URLs públicas (`/categoria/...` y `/producto/...`).
 * Se generan una sola vez, al crear el registro, y no cambian al editar el
 * nombre para no romper enlaces compartidos.
 *
 * La base tiene una restricción `@unique` sobre `slug`. Este módulo resuelve
 * las colisiones habituales con sufijos (`-2`, `-3`, ...) y expone un helper
 * para detectar el error de unicidad de Prisma si dos altas compiten a la vez.
 */

const COMBINING_MARKS = /[\u0300-\u036f]/g;
const FALLBACK_SLUG = 'item';
export const SLUG_MAX_LENGTH = 80;

/**
 * Convierte un texto en un slug apto para una URL.
 *
 * - Descompone tildes y diéresis (`NFD`) y elimina las marcas diacríticas.
 * - Convierte la ñ en n y pasa todo a minúsculas.
 * - Reemplaza cualquier secuencia que no sea letra o número por un guion.
 * - Recorta guiones sobrantes y limita el largo.
 *
 * @param {unknown} value Texto de origen.
 * @param {{ fallback?: string, maxLength?: number }} [options]
 * @returns {string}
 */
export function slugify(value, { fallback = FALLBACK_SLUG, maxLength = SLUG_MAX_LENGTH } = {}) {
  const text = String(value ?? '')
    .normalize('NFD')
    .replace(COMBINING_MARKS, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  const limited = text.slice(0, Math.max(1, maxLength)).replace(/-+$/g, '');
  return limited || fallback;
}

/**
 * Agrega un sufijo numérico sin superar el largo máximo.
 *
 * @param {string} base
 * @param {number} suffix
 * @param {number} maxLength
 * @returns {string}
 */
function withSuffix(base, suffix, maxLength) {
  const suffixText = `-${suffix}`;
  const room = Math.max(1, maxLength - suffixText.length);
  const trimmed = base.slice(0, room).replace(/-+$/g, '') || FALLBACK_SLUG;
  return `${trimmed}${suffixText}`;
}

/**
 * Genera un slug libre consultando una función de existencia.
 *
 * El primer candidato es el slug base. Si ya existe, prueba `-2`, `-3`, etc.
 * La función `isTaken` debe devolver una promesa booleana y consultar la base.
 *
 * @param {unknown} value Texto de origen.
 * @param {(slug: string) => Promise<boolean>} isTaken
 * @param {{ fallback?: string, maxLength?: number, maxAttempts?: number }} [options]
 * @returns {Promise<string>}
 */
export async function generateUniqueSlug(
  value,
  isTaken,
  { fallback = FALLBACK_SLUG, maxLength = SLUG_MAX_LENGTH, maxAttempts = 50 } = {},
) {
  if (typeof isTaken !== 'function') {
    throw new TypeError('generateUniqueSlug necesita una función isTaken.');
  }

  const base = slugify(value, { fallback, maxLength });
  if (!(await isTaken(base))) return base;

  for (let suffix = 2; suffix <= maxAttempts + 1; suffix += 1) {
    const candidate = withSuffix(base, suffix, maxLength);
    if (!(await isTaken(candidate))) return candidate;
  }

  throw new Error(`No se pudo generar un slug único para "${base}".`);
}

/**
 * Detecta el error de restricción única de Prisma (`P2002`).
 *
 * Además de resolver colisiones antes de escribir, las rutas deben capturar
 * este error: entre la consulta de disponibilidad y el `create` otra persona
 * (o el mismo administrador en dos pestañas) podría haber usado el slug.
 *
 * @param {unknown} error
 * @param {string} [field] Campo opcional para verificar el detalle.
 * @returns {boolean}
 */
export function isUniqueConstraintError(error, field) {
  if (!error || typeof error !== 'object' || error.code !== 'P2002') return false;
  if (!field) return true;

  const target = error.meta?.target;
  if (Array.isArray(target)) return target.includes(field);
  if (typeof target === 'string') return target.includes(field);
  return true;
}
