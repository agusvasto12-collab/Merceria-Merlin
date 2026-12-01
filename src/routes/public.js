import { Router } from 'express';

import { categories, site } from '../data/site.js';

const router = Router();

router.get('/', (req, res) => {
  res.render('pages/home', {
    title: `${site.fullName} · Catálogo digital`,
    description: site.description,
  });
});

router.get('/categoria/:slug', (req, res, next) => {
  const category = categories.find((item) => item.slug === req.params.slug);

  if (!category) return next();

  res.render('pages/category', {
    title: `${category.name} · ${site.name}`,
    description: category.description,
    category,
    otherCategories: categories.filter((item) => item.slug !== category.slug),
  });
});

router.get('/buscar', (req, res) => {
  const rawQuery = typeof req.query.q === 'string' ? req.query.q : '';
  const query = rawQuery.trim().slice(0, 80);

  res.render('pages/search', {
    title: query ? `Buscar: ${query} · ${site.name}` : `Buscar · ${site.name}`,
    description: 'Buscá productos por nombre, marca, color o característica.',
    query,
  });
});

export default router;
