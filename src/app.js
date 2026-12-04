import path from 'node:path';
import { fileURLToPath } from 'node:url';

import compression from 'compression';
import express from 'express';
import expressLayouts from 'express-ejs-layouts';
import helmet from 'helmet';

import { env } from './config/env.js';
import { getNavigationCategories } from './data/catalog.js';
import { icons } from './data/icons.js';
import { site } from './data/site.js';
import { formatPrice, formatProductPrice, formatSaleMode } from './lib/format.js';
import adminRoutes from './routes/admin/index.js';
import publicRoutes from './routes/public.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();

// Render (y la mayoría de los proxies) envía la IP real en X-Forwarded-For.
app.set('trust proxy', 1);
app.disable('x-powered-by');

// Vistas: EJS + un layout general para no repetir el HTML en cada página.
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);
app.set('layout', 'layouts/main');

const contentSecurityPolicy = {
  'script-src': ["'self'", "'unsafe-eval'"],
  'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
  'font-src': ["'self'", 'https://fonts.gstatic.com'],
  'img-src': ["'self'", 'data:', 'https://res.cloudinary.com'],
  'connect-src': ["'self'", 'https://api.cloudinary.com'],
  'form-action': ["'self'"],
};

// En desarrollo, esta directiva fuerza https y rompe localhost.
if (!env.isProd) contentSecurityPolicy['upgrade-insecure-requests'] = null;

app.use(
  helmet({
    contentSecurityPolicy: {
      useDefaults: true,
      directives: contentSecurityPolicy,
    },
    crossOriginEmbedderPolicy: false,
    // HSTS solo en producción: en localhost podría forzar https y romper el desarrollo.
    strictTransportSecurity: env.isProd ? undefined : false,
  }),
);
app.use(compression());
app.use(express.urlencoded({ extended: false }));

app.use(
  express.static(path.join(__dirname, 'public'), {
    // Cache corto: si cambiamos el diseño, los clientes lo ven pronto.
    maxAge: env.isProd ? '1h' : 0,
  }),
);

// Datos disponibles en todas las vistas.
app.use(async (req, res, next) => {
  res.locals.site = site;
  res.locals.icons = icons;
  res.locals.siteUrl = env.siteUrl;
  res.locals.whatsappUrl = env.whatsappUrl;
  res.locals.instagramUrl = env.instagramUrl;
  res.locals.currentPath = req.path;
  res.locals.year = new Date().getFullYear();
  res.locals.isProd = env.isProd;
  res.locals.isIndexable = env.isIndexable;
  res.locals.title = site.fullName;
  res.locals.description = site.description;

  // El panel administrativo no usa la navegación pública ni el header/footer.
  // Evitamos consultar categorías en cada request de /admin.
  const isAdminRequest = req.path === '/admin' || req.path.startsWith('/admin/');

  if (isAdminRequest) {
    res.locals.categories = [];
  } else {
    // El header y el footer se dibujan en todas las páginas públicas, incluido
    // el 404. Si la base falla, la navegación queda vacía pero el sitio puede
    // mostrar su página de error sin romperse.
    try {
      res.locals.categories = await getNavigationCategories();
    } catch (error) {
      console.error('[categorías] No se pudo cargar la navegación:', error.message);
      res.locals.categories = [];
    }
  }

  res.locals.formatPrice = formatPrice;
  res.locals.formatSaleMode = formatSaleMode;
  res.locals.formatProductPrice = formatProductPrice;

  next();
});

// Panel administrativo: sesión, CSRF y rutas privadas.
app.use('/admin', adminRoutes);

app.use('/', publicRoutes);

// 404: cualquier ruta que no haya encontrado su página.
app.use((req, res) => {
  res.status(404).render('pages/404', {
    title: `Página no encontrada · ${site.name}`,
    description: 'La página que buscás no existe o cambió de dirección.',
  });
});

// Errores no controlados.
app.use((err, req, res, next) => {
  console.error('[error]', err);

  if (res.headersSent) return next(err);

  res.status(err.status || 500).render('pages/error', {
    title: `Algo salió mal · ${site.name}`,
    description: 'Ocurrió un error inesperado. Probá de nuevo en unos segundos.',
  });
});

export default app;
