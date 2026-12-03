/**
 * Login y logout del panel administrativo.
 *
 * El login está limitado por IP para frenar ataques de fuerza bruta. Todos los
 * POST validan el token CSRF de la sesión.
 */

import { randomBytes } from 'node:crypto';

import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';

import { authenticateAdmin } from '../../data/admin/auth.js';
import {
  isValidEmail,
  normalizeEmail,
  PASSWORD_MAX_LENGTH,
} from '../../lib/password.js';
import { SESSION_COOKIE_NAME, sessionCookieOptions } from '../../lib/session.js';
import { validateCsrf } from '../../middleware/admin.js';

const router = Router();

const LOGIN_ERROR = 'Email o contraseña incorrectos.';
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_ATTEMPTS = 10;

const loginLimiter = rateLimit({
  windowMs: LOGIN_WINDOW_MS,
  limit: LOGIN_MAX_ATTEMPTS,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  // Un login correcto no consume intentos.
  skipSuccessfulRequests: true,
  handler: (req, res) => {
    res.status(429).render('pages/admin/error', {
      layout: 'layouts/admin-auth',
      title: 'Demasiados intentos · Merlin',
      status: 429,
      heading: 'Demasiados intentos',
      message:
        'Esperá unos minutos antes de volver a intentar. Si sigue sin funcionar, cerrá y volvé a abrir el navegador.',
    });
  },
});

function renderLogin(res, { status = 200, email = '', error = null } = {}) {
  return res.status(status).render('pages/admin/login', {
    layout: 'layouts/admin-auth',
    title: 'Ingresar · Merlin',
    email,
    error,
  });
}

router.get('/login', (req, res) => {
  renderLogin(res);
});

router.post('/login', loginLimiter, validateCsrf, async (req, res, next) => {
  try {
    const email = normalizeEmail(req.body?.email);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (
      !isValidEmail(email) ||
      password.length === 0 ||
      password.length > PASSWORD_MAX_LENGTH
    ) {
      return renderLogin(res, { status: 401, email, error: LOGIN_ERROR });
    }

    const admin = await authenticateAdmin(email, password);
    if (!admin) {
      return renderLogin(res, { status: 401, email, error: LOGIN_ERROR });
    }

    // Regenerar el sid evita la fijación de sesión.
    return req.session.regenerate((error) => {
      if (error) return next(error);

      req.session.adminUserId = admin.id;
      req.session.csrfToken = randomBytes(32).toString('base64url');
      req.session.loggedAt = Date.now();

      return req.session.save((saveError) => {
        if (saveError) return next(saveError);
        return res.redirect(303, '/admin');
      });
    });
  } catch (error) {
    return next(error);
  }
});

router.post('/logout', validateCsrf, (req, res, next) => {
  req.session.destroy((error) => {
    if (error) return next(error);
    res.clearCookie(SESSION_COOKIE_NAME, sessionCookieOptions);
    return res.redirect(303, '/admin/login');
  });
});

export default router;
