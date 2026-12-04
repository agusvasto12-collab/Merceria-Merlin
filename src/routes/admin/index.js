/**
 * Rutas del panel administrativo.
 *
 * Las rutas de login y logout se montan antes de cargar al administrador para
 * que cerrar sesión funcione incluso si la cuenta fue desactivada. A partir de
 * `loadAdmin`, todo lo que sigue es privado.
 */

import { Router } from 'express';

import { adminNavigation, adminQuickLinks } from '../../data/admin/navigation.js';
import { flashMiddleware } from '../../lib/flash.js';
import { sessionMiddleware } from '../../lib/session.js';
import {
  adminHeaders,
  ensureCsrfToken,
  loadAdmin,
  requireAdmin,
  saveSessionBeforeRedirect,
  validateCsrf,
} from '../../middleware/admin.js';
import authRoutes from './auth.js';
import categoryRoutes from './categories.js';
import dashboardRoutes from './dashboard.js';
import productVariantRoutes from './product-variants.js';
import productRoutes from './products.js';
import sectionRoutes from './sections.js';

const router = Router();

router.use(adminHeaders);
router.use(sessionMiddleware);
router.use(ensureCsrfToken);
router.use(flashMiddleware);
router.use(saveSessionBeforeRedirect);

// La navegación es estática: queda disponible para el layout, las páginas y
// también para las pantallas de error del panel.
router.use((req, res, next) => {
  res.locals.adminNavigation = adminNavigation;
  res.locals.adminQuickLinks = adminQuickLinks;
  next();
});

router.use(authRoutes);

router.use(loadAdmin);
router.use(requireAdmin);

// A partir de acá todas las rutas privadas exigen el token CSRF en cada
// escritura. Los GET, HEAD y OPTIONS siguen pasando sin token.
router.use(validateCsrf);

router.use(dashboardRoutes);
router.use('/productos/:productId/variantes', productVariantRoutes);
router.use('/productos', productRoutes);
router.use('/categorias', categoryRoutes);
router.use(sectionRoutes);

// Cualquier ruta privada inexistente se resuelve dentro del panel.
router.use((req, res) => {
  res.status(404).render('pages/admin/error', {
    layout: 'layouts/admin',
    title: 'Página no encontrada · Merlin',
    pageTitle: 'Página no encontrada',
    activeSection: '',
    status: 404,
    heading: 'No encontramos esta página',
    message: 'La dirección del panel no existe o cambió. Volvé al inicio del panel.',
  });
});

// Errores no controlados del panel: nunca mostrar detalles internos.
router.use((error, req, res, next) => {
  if (res.headersSent) return next(error);

  console.error('[admin]', error.message);

  return res.status(500).render('pages/admin/error', {
    layout: req.admin ? 'layouts/admin' : 'layouts/admin-auth',
    title: 'Algo salió mal · Merlin',
    pageTitle: 'Algo salió mal',
    activeSection: '',
    status: 500,
    heading: 'Algo salió mal',
    message: 'Ocurrió un error inesperado. Probá de nuevo en unos segundos.',
  });
});

export default router;
