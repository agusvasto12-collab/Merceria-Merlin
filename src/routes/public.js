import { Router } from 'express';

import {
  getActiveBanner,
  getActiveFeaturedSections,
  getCategoryBySlug,
  getProductBySlug,
  getProductsByCategory,
  isPublicProduct,
  searchProducts,
} from '../data/catalog.js';
import { site } from '../data/site.js';

const router = Router();

// Inicio: banner vigente, categorías desde la base y secciones destacadas.
router.get('/', async (req, res) => {
  const [banner, featuredSections] = await Promise.all([
    getActiveBanner(),
    getActiveFeaturedSections(),
  ]);

  res.render('pages/home', {
    title: `${site.fullName} · Catálogo digital`,
    description: site.description,
    banner,
    featuredSections,
  });
});

// Categoría principal o subcategoría, con sus productos visibles.
router.get('/categoria/:slug', async (req, res, next) => {
  const category = await getCategoryBySlug(req.params.slug);
  if (!category) return next();

  const products = await getProductsByCategory(category);
  // En una subcategoría, "otras categorías" excluye a su categoría principal.
  const rootCategoryId = category.parentId ?? category.id;
  const otherCategories = (res.locals.categories ?? []).filter(
    (item) => item.id !== rootCategoryId,
  );

  res.render('pages/category', {
    title: `${category.name} · ${site.name}`,
    description: category.description || site.description,
    category,
    products,
    otherCategories,
  });
});

// Detalle de un producto visible.
router.get('/producto/:slug', async (req, res, next) => {
  const product = await getProductBySlug(req.params.slug);
  if (!product) return next();

  const relatedProducts = product.relatedTo
    .map((item) => item.relatedProduct)
    .filter(isPublicProduct)
    .slice(0, 4);

  const productUrl = `${res.locals.siteUrl}/producto/${product.slug}`;
  const whatsappProductUrl = res.locals.whatsappUrl
    ? `${res.locals.whatsappUrl}?text=${encodeURIComponent(
        `Hola Merlin, quiero consultar por ${product.name} (${productUrl})`,
      )}`
    : '';

  const description =
    product.description.length > 155
      ? `${product.description.slice(0, 152)}...`
      : product.description;

  res.render('pages/product', {
    title: `${product.name} · ${site.name}`,
    description,
    product,
    relatedProducts,
    whatsappProductUrl,
  });
});

// Buscador: consulta la base solo si hay al menos dos caracteres.
router.get('/buscar', async (req, res) => {
  const rawQuery = typeof req.query.q === 'string' ? req.query.q : '';
  const query = rawQuery.trim().slice(0, 80);
  const searched = query.length >= 2;
  const products = searched ? await searchProducts(query) : [];

  res.render('pages/search', {
    title: query ? `Buscar: ${query} · ${site.name}` : `Buscar · ${site.name}`,
    description: 'Buscá productos por nombre, marca, color o característica.',
    query,
    searched,
    products,
  });
});

export default router;
