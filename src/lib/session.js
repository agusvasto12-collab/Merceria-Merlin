/**
 * Sesión del panel administrativo.
 *
 * Se persiste en Neon con `express-session` y el store de Prisma, así las
 * sesiones sobreviven reinicios del servidor. No se usa `MemoryStore`.
 *
 * La cookie solo se envía a `/admin`, es HttpOnly, SameSite=Lax y en
 * producción agrega Secure. En Render, `trust proxy` está configurado en
 * `src/app.js` y `proxy` permite que express-session confíe en el proxy.
 */

import { PrismaSessionStore } from '@quixo3/prisma-session-store';
import session from 'express-session';

import { env } from '../config/env.js';
import { prisma } from './prisma.js';

export const SESSION_COOKIE_NAME = 'merlin.sid';
export const SESSION_MAX_AGE_MS = 8 * 60 * 60 * 1000;

export const sessionCookieOptions = Object.freeze({
  httpOnly: true,
  sameSite: 'lax',
  secure: env.isProd,
  path: '/admin',
});

const store = new PrismaSessionStore(prisma, {
  // Limpia sesiones vencidas cada 15 minutos.
  checkPeriod: 15 * 60 * 1000,
  // Usa el sid como clave primaria, sin generar otro identificador.
  dbRecordIdIsSessionId: true,
  sessionModelName: 'session',
});

export const sessionMiddleware = session({
  name: SESSION_COOKIE_NAME,
  secret: env.sessionSecret,
  store,
  resave: false,
  saveUninitialized: false,
  // Renueva el vencimiento mientras el administrador esté usando el panel.
  rolling: true,
  proxy: env.isProd,
  cookie: {
    ...sessionCookieOptions,
    maxAge: SESSION_MAX_AGE_MS,
  },
});
