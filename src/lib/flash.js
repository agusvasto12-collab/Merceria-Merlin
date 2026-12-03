/**
 * Mensajes flash del panel administrativo.
 *
 * Se guardan en la sesión existente (persistida en Neon) y se consumen una
 * sola vez en la siguiente petición. Así, después de un POST se puede
 * redirigir (patrón PRG) y mostrar el resultado sin repetir el envío.
 *
 * Solo hay cuatro tipos y se guardan como máximo ocho mensajes por sesión.
 */

const FLASH_SESSION_KEY = 'flashMessages';
const FLASH_TYPES = new Set(['success', 'error', 'warning', 'info']);
const MAX_FLASH_MESSAGES = 8;
const MAX_FLASH_LENGTH = 500;

/**
 * Agrega un mensaje a la sesión.
 *
 * @param {import('express').Request} req
 * @param {'success' | 'error' | 'warning' | 'info'} type
 * @param {string} message
 */
export function addFlash(req, type, message) {
  if (!req?.session) {
    throw new TypeError('addFlash necesita una sesión de express-session.');
  }

  const text = String(message ?? '').trim();
  if (!text) return;

  const normalizedType = FLASH_TYPES.has(type) ? type : 'info';
  const current = Array.isArray(req.session[FLASH_SESSION_KEY])
    ? req.session[FLASH_SESSION_KEY]
    : [];

  req.session[FLASH_SESSION_KEY] = [
    ...current,
    { type: normalizedType, message: text.slice(0, MAX_FLASH_LENGTH) },
  ].slice(-MAX_FLASH_MESSAGES);
}

/** Atajo para mensajes de éxito. */
export function addSuccessFlash(req, message) {
  addFlash(req, 'success', message);
}

/** Atajo para mensajes de error. */
export function addErrorFlash(req, message) {
  addFlash(req, 'error', message);
}

/**
 * Devuelve los mensajes pendientes y los elimina de la sesión.
 *
 * @param {import('express').Request} req
 * @returns {Array<{ type: 'success' | 'error' | 'warning' | 'info', message: string }>}
 */
export function consumeFlash(req) {
  if (!req?.session) return [];

  const stored = req.session[FLASH_SESSION_KEY];
  if (stored === undefined) return [];

  delete req.session[FLASH_SESSION_KEY];
  if (!Array.isArray(stored)) return [];

  return stored
    .filter(
      (item) =>
        item &&
        typeof item.message === 'string' &&
        item.message.trim().length > 0 &&
        FLASH_TYPES.has(item.type),
    )
    .map((item) => ({ type: item.type, message: item.message.trim() }));
}

/**
 * Middleware que expone los mensajes pendientes en `res.locals.flashMessages`.
 * Se monta después de `sessionMiddleware` y antes de las vistas.
 *
 * Si había mensajes, el consumo se persiste antes de renderizar para que un
 * guardado en curso no vuelva a escribir la sesión con los mensajes ya vistos.
 */
export function flashMiddleware(req, res, next) {
  res.locals.flashMessages = consumeFlash(req);

  if (res.locals.flashMessages.length === 0 || !req.session) {
    return next();
  }

  return req.session.save((error) => {
    if (error) return next(error);
    return next();
  });
}
