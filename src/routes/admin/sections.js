/**
 * Secciones que todavía no tienen CRUD.
 *
 * Cada ruta existe para que la navegación del panel no termine en un 404.
 * Muestran qué se va a poder hacer en los próximos pasos y no aceptan
 * escrituras: son únicamente GET.
 */

import { Router } from 'express';

import { adminQuickLinks } from '../../data/admin/navigation.js';

const router = Router();

for (const section of adminQuickLinks) {
  router.get(section.path, (req, res) => {
    res.render('pages/admin/placeholder', {
      layout: 'layouts/admin',
      title: `${section.label} · Merlin`,
      pageTitle: section.label,
      activeSection: section.key,
      section,
    });
  });
}

export default router;
