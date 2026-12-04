/**
 * Validaciones compartidas del CRUD administrativo.
 *
 * Cada lector devuelve `{ value, error }`:
 * - `value` es el dato normalizado y listo para Prisma.
 * - `error` es un texto en español para mostrar junto al campo, o `null`.
 *
 * Las rutas arman un objeto de errores con `createFieldErrors()` y vuelven a
 * mostrar el formulario si hay alguno. La validación de reglas de negocio
 * (por ejemplo, profundidad de categorías) vive en el módulo de cada recurso.
 */

export const SALE_MODES = Object.freeze(['UNIT', 'SKEIN', 'PER_100_GRAMS', 'PER_METER']);

// Decimal(10, 2): ocho dígitos enteros y dos decimales.
export const MAX_PRICE = 99_999_999.99;
export const MAX_WEIGHT_GRAMS = 1_000_000;
export const MAX_SORT_ORDER = 100_000;
export const IMAGE_URL_MAX_LENGTH = 2048;
export const CLOUDINARY_HOST = 'res.cloudinary.com';

export const MAX_LENGTH = Object.freeze({
  categoryName: 80,
  categoryDescription: 400,
  categoryIcon: 40,
  productName: 140,
  productDescription: 5000,
  brand: 80,
  productType: 80,
  material: 120,
  sizeLabel: 80,
  recommendedNeedle: 80,
  variantName: 80,
  variantCode: 60,
  imageAlt: 200,
});

/**
 * Crea un contenedor de errores por campo.
 *
 * `errors` se pasa tal cual a las vistas: `{ campo: ['mensaje', ...] }`.
 */
export function createFieldErrors() {
  const errors = Object.create(null);

  return {
    errors,

    add(field, message) {
      if (!message) return;
      (errors[field] ??= []).push(message);
    },

    /** Agrega el error de un lector y devuelve su valor normalizado. */
    take(field, result) {
      if (result?.error) this.add(field, result.error);
      return result?.value ?? null;
    },

    get hasErrors() {
      return Object.keys(errors).length > 0;
    },

    get messages() {
      return Object.values(errors).flat();
    },
  };
}

/** Normaliza un texto de una línea: recorta y colapsa espacios. */
export function normalizeLine(value) {
  if (typeof value !== 'string') return '';
  return value.replace(/\s+/g, ' ').trim();
}

/** Normaliza un texto multilínea sin perder los saltos de párrafo. */
export function normalizeMultiline(value) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t\f\v]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * Lee un texto obligatorio u opcional.
 *
 * @param {unknown} value
 * @param {{
 *   required?: boolean,
 *   minLength?: number,
 *   maxLength?: number,
 *   label?: string,
 *   multiline?: boolean,
 *   requiredMessage?: string,
 * }} [options]
 */
export function readText(
  value,
  {
    required = false,
    minLength = 0,
    maxLength = 500,
    label = 'El campo',
    multiline = false,
    requiredMessage = '',
  } = {},
) {
  const text = multiline ? normalizeMultiline(value) : normalizeLine(value);

  if (!text) {
    return required
      ? { value: '', error: requiredMessage || `${label} es obligatorio.` }
      : { value: '', error: null };
  }

  if (text.length < minLength) {
    return { value: text, error: `${label} debe tener al menos ${minLength} caracteres.` };
  }

  if (text.length > maxLength) {
    return { value: text, error: `${label} no puede superar los ${maxLength} caracteres.` };
  }

  return { value: text, error: null };
}

/** Convierte un texto vacío en `null` para los campos opcionales de Prisma. */
export function emptyToNull(value) {
  return value === '' || value === undefined ? null : value;
}

/**
 * Lee un identificador numérico positivo (por ejemplo, el `:id` de una ruta).
 * Devuelve `null` cuando el valor no es válido.
 */
export function parseId(value) {
  if (typeof value !== 'string' && typeof value !== 'number') return null;

  const text = String(value).trim();
  if (!/^\d+$/.test(text)) return null;

  const id = Number(text);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

/**
 * Lee un entero opcional u obligatorio dentro de un rango.
 *
 * @param {unknown} value
 * @param {{ required?: boolean, min?: number, max?: number, label?: string }} [options]
 */
export function readInteger(
  value,
  {
    required = false,
    min = 0,
    max = MAX_SORT_ORDER,
    label = 'El valor',
  } = {},
) {
  if (value === undefined || value === null || String(value).trim() === '') {
    return required
      ? { value: null, error: `${label} es obligatorio.` }
      : { value: null, error: null };
  }

  const text = String(value).trim();
  if (!/^-?\d+$/.test(text)) {
    return { value: null, error: `${label} debe ser un número entero.` };
  }

  const number = Number(text);
  if (!Number.isSafeInteger(number) || number < min || number > max) {
    return { value: null, error: `${label} debe estar entre ${min} y ${max}.` };
  }

  return { value: number, error: null };
}

/**
 * Interpreta un precio escrito por una persona.
 *
 * Acepta `8500`, `8500.50`, `8500,50`, `8.500,50` y `8,500.50`. Un separador
 * único seguido de tres dígitos se interpreta como separador de miles
 * (`8.500` = 8500); con uno o dos dígitos se interpreta como decimales.
 *
 * @returns {{ value: number, error: null } | { value: null, error: string }}
 *   `value` es un número; usá `toDecimalString` antes de guardarlo.
 */
export function readPrice(
  value,
  { required = true, min = 0.01, max = MAX_PRICE, label = 'El precio' } = {},
) {
  if (value === undefined || value === null || String(value).trim() === '') {
    return required
      ? { value: null, error: `${label} es obligatorio.` }
      : { value: null, error: null };
  }

  const parsed = parsePriceText(value);
  if (parsed === null) {
    return {
      value: null,
      error: `${label} no es válido. Usá un número mayor que cero, por ejemplo 8500,50.`,
    };
  }

  const amount = Number(parsed);
  if (!Number.isFinite(amount) || amount < min) {
    return { value: null, error: `${label} debe ser mayor o igual a ${min}.` };
  }

  if (amount > max) {
    return { value: null, error: `${label} no puede superar ${max}.` };
  }

  return { value: amount, error: null };
}

/**
 * Convierte el texto de un precio a una cadena decimal simple (`8500.50`),
 * o `null` si no es válido. No aplica límites de negocio.
 */
export function parsePriceText(value) {
  if (typeof value === 'number') {
    return Number.isFinite(value) && value >= 0 ? String(value) : null;
  }

  if (typeof value !== 'string') return null;

  let text = value.trim().replace(/\s+/g, '').replace(/^\$/, '');
  if (!text) return null;

  if (text.startsWith('-') || text.startsWith('+')) return null;
  if (!/^[0-9.,]+$/.test(text)) return null;

  const hasComma = text.includes(',');
  const hasDot = text.includes('.');

  if (hasComma && hasDot) {
    const decimalIsComma = text.lastIndexOf(',') > text.lastIndexOf('.');
    const decimalSeparator = decimalIsComma ? ',' : '.';
    const thousandsSeparator = decimalIsComma ? '.' : ',';

    text = text.split(thousandsSeparator).join('');
    const lastDecimal = text.lastIndexOf(decimalSeparator);
    text = `${text.slice(0, lastDecimal).replaceAll(decimalSeparator, '')}.${text.slice(
      lastDecimal + 1,
    )}`;
  } else if (hasComma || hasDot) {
    const separator = hasComma ? ',' : '.';
    const groups = text.split(separator);

    if (groups.length === 2) {
      const [integer, decimals] = groups;
      if (!integer || !decimals) return null;

      // "8.500" / "8,500" son miles; "8.50" / "8,50" son decimales.
      if (decimals.length === 3 && integer.length <= 3) {
        text = `${integer}${decimals}`;
      } else {
        text = `${integer}.${decimals}`;
      }
    } else if (groups.length > 2) {
      const last = groups.pop();
      const middle = groups.slice(1);
      if (!last || last.length !== 3 || !middle.every((group) => group.length === 3)) {
        return null;
      }
      text = `${groups.join('')}${last}`;
    } else {
      return null;
    }
  }

  if (!/^\d+(\.\d+)?$/.test(text)) return null;

  const [, decimals = ''] = text.split('.');
  if (decimals.length > 2) return null;

  const amount = Number(text);
  return Number.isFinite(amount) && amount >= 0 ? text : null;
}

/** Convierte un número a la cadena que espera Prisma para `Decimal(10,2)`. */
export function toDecimalString(amount) {
  return Number(amount).toFixed(2);
}

/** Lee un valor de un conjunto cerrado (por ejemplo, el enum `SaleMode`). */
export function readEnum(
  value,
  allowed,
  {
    required = true,
    label = 'El valor',
    requiredMessage = '',
    invalidMessage = '',
  } = {},
) {
  const text = typeof value === 'string' ? value.trim() : '';

  if (!text) {
    return required
      ? { value: null, error: requiredMessage || `${label} es obligatorio.` }
      : { value: null, error: null };
  }

  if (!allowed.includes(text)) {
    return { value: null, error: invalidMessage || `${label} no es válido.` };
  }

  return { value: text, error: null };
}

/** Interpreta un checkbox o un valor booleano de un formulario HTML. */
export function readBoolean(value) {
  if (value === true) return true;
  if (typeof value !== 'string') return false;

  return ['on', '1', 'true', 'yes', 'si', 'sí'].includes(value.trim().toLowerCase());
}

/**
 * Lee una URL de imagen de Cloudinary.
 *
 * El CSP del sitio solo permite `https://res.cloudinary.com`, así que no se
 * aceptan otros dominios, HTTP, credenciales ni puertos personalizados.
 */
export function readCloudinaryUrl(
  value,
  { required = true, label = 'La URL de la imagen' } = {},
) {
  const text = typeof value === 'string' ? value.trim() : '';

  if (!text) {
    return required
      ? { value: '', error: `${label} es obligatoria.` }
      : { value: '', error: null };
  }

  if (text.length > IMAGE_URL_MAX_LENGTH) {
    return { value: '', error: `${label} es demasiado larga.` };
  }

  let url;
  try {
    url = new URL(text);
  } catch {
    return { value: '', error: `${label} no es una dirección válida.` };
  }

  if (url.protocol !== 'https:') {
    return { value: '', error: `${label} debe empezar con https://.` };
  }

  if (url.hostname !== CLOUDINARY_HOST) {
    return { value: '', error: `${label} debe pertenecer a ${CLOUDINARY_HOST}.` };
  }

  if (url.username || url.password || url.port) {
    return { value: '', error: `${label} no puede incluir credenciales ni puertos.` };
  }

  if (!url.pathname || url.pathname === '/') {
    return { value: '', error: `${label} debe apuntar a una imagen concreta.` };
  }

  return { value: url.toString(), error: null };
}
