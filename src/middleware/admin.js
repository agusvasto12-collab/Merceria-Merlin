/**
 * Middlewares de seguridad del panel administrativo.
 *
 * - Cabeceras para que las páginas privadas no se cacheen ni se indexen.
 * - Token CSRF sincronizado, guardado en la sesión del servidor.
 * - Carga del administrador en cada request privada, verificando que siga
 *   existiendo y activo.
 */

import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';

import { prisma } from '../lib/prisma.js';
import { SESSION_COOKIE_NAME, sessionCookieOptions } from '../lib/session.js';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);
const CSRF_FIELD = '_csrf';

function tokensMatch(expected, received) {
  if (typeof expected !== 'string' || typeof received !== 'string') return false;
  if (expected.length === 0 || received.length === 0) return false;

  // Comparar hashes de tamaño fijo evita filtrar el largo del token.
  const left = createHash('sha256').update(expected).digest();
  const right = createHash('sha256').update(received).digest();
  return timingSafeEqual(left, right);
}

/** Agrega cabeceras de privacidad a todo `/admin`. */
export function adminHeaders(req, res, next) {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.set('Pragma', 'no-cache');
  res.set('Expires', '0');
  res.set('X-Robots-Tag', 'noindex, nofollow');
  res.set('Referrer-Policy', 'no-referrer');
  next();
}

/** Genera el token CSRF de la sesión al abrir una página segura. */
export function ensureCsrfToken(req, res, next) {
  // Solo se crea sesión para el formulario de login o para un admin ya
  // autenticado. Así, golpear /admin sin sesión no llena la tabla Session.
  const needsToken =
    req.path === '/login' || Number.isInteger(req.session.adminUserId);

  res.locals.csrfToken = req.session.csrfToken ?? '';

  if (!SAFE_METHODS.has(req.method) || !needsToken || req.session.csrfToken) {
    return next();
  }

  req.session.csrfToken = randomBytes(32).toString('base64url');
  res.locals.csrfToken = req.session.csrfToken;

  // Guardar antes de renderizar evita que un formulario llegue al servidor
  // antes de que el token esté persistido en Neon.
  return req.session.save((error) => {
    if (error) return next(error);
    return next();
  });
}

/**
 * Persiste la sesión antes de enviar una redirección.
 *
 * `express-session` empieza a escribir la respuesta mientras el guardado sigue
 * en curso. Con el store de Prisma y `rolling`, el navegador puede pedir la
 * página de destino antes de que el flash (o el login) llegue a la base y el
 * mensaje se pierde. Guardar explícitamente antes de redirigir evita la carrera.
 */
export function saveSessionBeforeRedirect(req, res, next) {
  const redirect = res.redirect.bind(res);

  res.redirect = function redirectAfterSessionSave(...args) {
    if (!req.session) return redirect(...args);

    return req.session.save((error) => {
      if (error) return next(error);
      return redirect(...args);
    });
  };

  next();
}

/** Rechaza cualquier escritura sin un token CSRF válido para esta sesión. */
export function validateCsrf(req, res, next) {
  if (SAFE_METHODS.has(req.method)) return next();

  if (tokensMatch(req.session?.csrfToken, req.body?.[CSRF_FIELD])) {
    return next();
  }

  // En el login todavía no hay administrador cargado. En el resto del panel,
  // el error se muestra dentro del layout privado para no sacar a la persona
  // de su contexto (y para no ofrecerle un enlace al login ya iniciado).
  const isAuthenticated = Boolean(req.admin);

  return res.status(403).render('pages/admin/error', {
    layout: isAuthenticated ? 'layouts/admin' : 'layouts/admin-auth',
    title: 'No pudimos verificar el formulario · Merlin',
    pageTitle: 'No pudimos verificar el formulario',
    activeSection: '',
    status: 403,
    heading: 'No pudimos verificar el formulario',
    message: 'Recargá la página y volvé a intentar la operación.',
  });
}

/**
 * Carga el administrador de la sesión en `req.admin` y `res.locals.admin`.
 * Si la cuenta fue borrada o desactivada, destruye la sesión y limpia la cookie.
 */
export async function loadAdmin(req, res, next) {
  res.locals.admin = null;

  const adminId = req.session?.adminUserId;
  if (!Number.isInteger(adminId)) return next();

  try {
    const admin = await prisma.adminUser.findUnique({
      where: { id: adminId },
      select: { id: true, name: true, email: true, isActive: true },
    });

    if (!admin || !admin.isActive) {
      return req.session.destroy((error) => {
        if (error) return next(error);
        res.clearCookie(SESSION_COOKIE_NAME, sessionCookieOptions);
        return next();
      });
    }

    req.admin = admin;
    res.locals.admin = admin;
    return next();
  } catch (error) {
    return next(error);
  }
}

/** Exige una sesión válida; si no, manda al login. */
export function requireAdmin(req, res, next) {
  if (req.admin) return next();
  return res.redirect(302, '/admin/login');
}
