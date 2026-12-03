/**
 * Dashboard principal del panel.
 *
 * Los conteos se consultan a Neon en cada visita. La ruta queda protegida por
 * `loadAdmin` y `requireAdmin`, montados en `routes/admin/index.js`.
 */

import { Router } from 'express';

import { getDashboardSummary } from '../../data/admin/dashboard.js';

const router = Router();

router.get('/', async (req, res) => {
  const summary = await getDashboardSummary();

  res.render('pages/admin/dashboard', {
    layout: 'layouts/admin',
    title: 'Panel · Merlin',
    pageTitle: 'Panel',
    activeSection: 'dashboard',
    summary,
  });
});

export default router;
