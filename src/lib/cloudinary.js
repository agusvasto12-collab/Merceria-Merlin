/**
 * Integración con Cloudinary.
 *
 * Las fotos se suben directamente desde el navegador con una firma generada
 * acá. El servidor decide la carpeta y los formatos permitidos; el navegador
 * no puede cambiarlos sin invalidar la firma. El tamaño máximo se valida en el
 * servidor con el resultado real de la subida antes de guardar el registro.
 *
 * `CLOUDINARY_API_SECRET` nunca sale de este módulo: solo se usa para calcular
 * la firma SHA-1 y para autenticar el borrado de assets. Este archivo no debe
 * importarse desde JavaScript público ni desde las vistas.
 */

import { createHash } from 'node:crypto';

import { env } from '../config/env.js';

export const PRODUCT_IMAGE_FOLDER_ROOT = 'merlin/productos';
export const PRODUCT_IMAGE_ALLOWED_FORMATS = Object.freeze(['jpg', 'png', 'webp', 'avif']);
export const PRODUCT_IMAGE_MAX_BYTES = 8 * 1024 * 1024;

const CLOUDINARY_API_BASE = 'https://api.cloudinary.com/v1_1';

/**
 * Normaliza un ID de producto recibido como número o como string de ruta.
 * Devuelve `null` si no es un entero positivo.
 */
function normalizeProductId(productId) {
  const text = typeof productId === 'string' ? productId.trim() : String(productId ?? '');
  if (!/^\d+$/.test(text)) return null;

  const parsed = Number(text);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}

/** Indica si las tres credenciales de Cloudinary están completas. */
export function isCloudinaryConfigured() {
  return env.cloudinary.isConfigured;
}

/**
 * Construye la carpeta que el servidor asigna a las fotos de un producto.
 * El navegador nunca elige esta ruta: se deriva siempre del ID de la ruta.
 */
export function buildProductImageFolder(productId) {
  const id = normalizeProductId(productId);

  if (id === null) {
    throw new Error('El ID del producto debe ser un entero positivo.');
  }

  return `${PRODUCT_IMAGE_FOLDER_ROOT}/${id}`;
}

/**
 * Comprueba que una carpeta recibida coincida exactamente con la carpeta
 * permitida para el producto. Sirve para rechazar valores manipulados por el
 * navegador antes de firmar o borrar un asset.
 */
export function isProductImageFolder(folder, productId) {
  const id = normalizeProductId(productId);
  if (id === null || typeof folder !== 'string') return false;

  return folder.trim() === `${PRODUCT_IMAGE_FOLDER_ROOT}/${id}`;
}

/**
 * Valida el tamaño real informado por Cloudinary antes de guardar la foto.
 *
 * Cloudinary no ofrece un límite de bytes por subida firmada (el widget solo
 * valida en el navegador). Por eso el servidor debe llamar a esta función con
 * el campo `bytes` de la respuesta de subida antes de crear el registro; si no
 * cumple, hay que borrar el asset recién subido.
 */
export function isProductImageSizeAllowed(bytes) {
  const size = Number(bytes);
  return Number.isFinite(size) && size > 0 && size <= PRODUCT_IMAGE_MAX_BYTES;
}

export function assertProductImageSize(bytes) {
  if (!isProductImageSizeAllowed(bytes)) {
    const maxMb = PRODUCT_IMAGE_MAX_BYTES / (1024 * 1024);
    throw new Error(`La imagen supera el tamaño máximo permitido (${maxMb} MB).`);
  }

  return true;
}

function toSignatureValue(value) {
  return Array.isArray(value) ? value.join(',') : String(value);
}

/**
 * Firma parámetros con el algoritmo de Cloudinary: orden alfabético,
 * `clave=valor` unidos por `&`, secreto al final y SHA-1 en hexadecimal.
 */
function signParams(params) {
  const payload = Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .map(([key, value]) => [key, toSignatureValue(value)])
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([key, value]) => `${key}=${value}`)
    .join('&');

  return createHash('sha1')
    .update(`${payload}${env.cloudinary.apiSecret}`)
    .digest('hex');
}

/**
 * Prepara una subida directa firmada para las fotos de un producto.
 *
 * Devuelve solo los datos que el navegador necesita. La carpeta y los formatos
 * permitidos viajan firmados: si alguien los modifica, Cloudinary rechaza la
 * subida. El secreto no forma parte del resultado.
 *
 * El tamaño máximo se expone en `constraints` para la validación del navegador
 * (experiencia de usuario) y se debe volver a verificar en el servidor con
 * `assertProductImageSize` antes de guardar el registro.
 *
 * @param {number|string} productId ID del producto.
 * @param {{ timestamp?: number }} [options] Solo para pruebas reproducibles.
 */
export function createProductImageUploadSignature(productId, { timestamp } = {}) {
  if (!isCloudinaryConfigured()) {
    throw new Error('Cloudinary no está configurado.');
  }

  const folder = buildProductImageFolder(productId);
  const signedTimestamp =
    Number.isInteger(timestamp) && timestamp > 0
      ? timestamp
      : Math.floor(Date.now() / 1000);

  const signedParams = {
    allowed_formats: PRODUCT_IMAGE_ALLOWED_FORMATS.join(','),
    folder,
    timestamp: signedTimestamp,
  };

  return {
    cloudName: env.cloudinary.cloudName,
    uploadUrl: `${CLOUDINARY_API_BASE}/${encodeURIComponent(env.cloudinary.cloudName)}/image/upload`,
    fields: {
      api_key: env.cloudinary.apiKey,
      timestamp: String(signedTimestamp),
      folder,
      allowed_formats: signedParams.allowed_formats,
      signature: signParams(signedParams),
    },
    constraints: {
      folder,
      allowedFormats: [...PRODUCT_IMAGE_ALLOWED_FORMATS],
      maxFileSize: PRODUCT_IMAGE_MAX_BYTES,
    },
  };
}

/**
 * Borra un asset de Cloudinary mediante la API administrativa.
 *
 * El llamador debe verificar antes que ningún otro registro use el mismo
 * `public_id`. La función no conoce la base de datos: solo ejecuta el borrado.
 *
 * @param {string} publicId Identificador del asset en Cloudinary.
 * @param {{ invalidate?: boolean, fetchImpl?: typeof fetch }} [options]
 */
export async function deleteCloudinaryAsset(
  publicId,
  { invalidate = true, fetchImpl = fetch } = {},
) {
  if (!isCloudinaryConfigured()) {
    throw new Error('Cloudinary no está configurado.');
  }

  const id = typeof publicId === 'string' ? publicId.trim() : '';
  if (!id) {
    throw new Error('El public_id del asset es obligatorio.');
  }
  if (typeof fetchImpl !== 'function') {
    throw new Error('No hay un cliente HTTP disponible para contactar a Cloudinary.');
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const signedParams = {
    public_id: id,
    timestamp,
    ...(invalidate ? { invalidate: true } : {}),
  };

  const body = new URLSearchParams({
    public_id: id,
    timestamp: String(timestamp),
    api_key: env.cloudinary.apiKey,
    signature: signParams(signedParams),
  });

  if (invalidate) body.set('invalidate', 'true');

  let response;
  try {
    response = await fetchImpl(
      `${CLOUDINARY_API_BASE}/${encodeURIComponent(env.cloudinary.cloudName)}/image/destroy`,
      { method: 'POST', body },
    );
  } catch (error) {
    throw new Error('No se pudo contactar a Cloudinary para borrar la imagen.', {
      cause: error,
    });
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    // La respuesta puede no ser JSON; se informa el estado HTTP más abajo.
  }

  if (!response.ok) {
    const detail = payload?.error?.message || `HTTP ${response.status}`;
    throw new Error(`Cloudinary rechazó el borrado: ${detail}`);
  }

  // "not found" también es un resultado aceptable: el asset ya no existe.
  if (payload?.result === 'ok' || payload?.result === 'not found') {
    return { result: payload.result, publicId: id };
  }

  const detail = payload?.result ? `: ${payload.result}` : '.';
  throw new Error(`Cloudinary devolvió una respuesta inesperada al borrar la imagen${detail}`);
}
