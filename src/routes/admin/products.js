/**
 * Administración básica de productos.
 *
 * Reglas:
 * - el nombre, la descripción, el precio, la modalidad de venta y la categoría
 *   son obligatorios;
 * - el slug se genera al crear y no cambia al editar;
 * - los productos ocultos siguen visibles en el panel;
 * - el borrado se confirma mostrando las relaciones que se eliminan en cascada.
 *
 * Todas las escrituras llegan hasta acá después de `requireAdmin` y del
 * `validateCsrf` global montado en `routes/admin/index.js`.
 */

import { Router } from 'express';

import {
  createProduct,
  deleteProduct,
  getProductBasic,
  getProductDetail,
  getProductList,
  setProductVisibility,
  updateProduct,
} from '../../data/admin/products.js';
import {
  getCategoryBasic,
  getCategoryTree,
} from '../../data/admin/categories.js';
import {
  createFieldErrors,
  emptyToNull,
  MAX_LENGTH,
  MAX_WEIGHT_GRAMS,
  parseId,
  readBoolean,
  readEnum,
  readInteger,
  readPrice,
  readText,
  SALE_MODES,
  toDecimalString,
} from '../../data/admin/validation.js';
import { addErrorFlash, addSuccessFlash } from '../../lib/flash.js';
import { SALE_MODE_LABELS } from '../../lib/format.js';

const router = Router();

const DEFAULT_VALUES = Object.freeze({
  name: '',
  description: '',
  brand: '',
  productType: '',
  material: '',
  sizeLabel: '',
  weightGrams: '',
  recommendedNeedle: '',
  price: '',
  saleMode: '',
  categoryId: '',
  isVisible: true,
});

const FORM_LIMITS = Object.freeze({
  name: MAX_LENGTH.productName,
  description: MAX_LENGTH.productDescription,
  brand: MAX_LENGTH.brand,
  productType: MAX_LENGTH.productType,
  material: MAX_LENGTH.material,
  sizeLabel: MAX_LENGTH.sizeLabel,
  recommendedNeedle: MAX_LENGTH.recommendedNeedle,
  weightGrams: MAX_WEIGHT_GRAMS,
});

const SALE_MODE_OPTIONS = Object.freeze(
  Object.entries(SALE_MODE_LABELS).map(([value, label]) => ({ value, label })),
);

export function valuesFromProduct(product) {
  return {
    name: product.name,
    description: product.description ?? '',
    brand: product.brand ?? '',
    productType: product.productType ?? '',
    material: product.material ?? '',
    sizeLabel: product.sizeLabel ?? '',
    weightGrams: product.weightGrams === null ? '' : String(product.weightGrams ?? ''),
    recommendedNeedle: product.recommendedNeedle ?? '',
    price: String(product.price ?? ''),
    saleMode: product.saleMode ?? '',
    categoryId: String(product.categoryId),
    isVisible: product.isVisible,
  };
}

function valuesFromBody(body) {
  const text = (value) => (typeof value === 'string' ? value : '');

  return {
    name: text(body?.name),
    description: text(body?.description),
    brand: text(body?.brand),
    productType: text(body?.productType),
    material: text(body?.material),
    sizeLabel: text(body?.sizeLabel),
    weightGrams: text(body?.weightGrams),
    recommendedNeedle: text(body?.recommendedNeedle),
    price: text(body?.price),
    saleMode: text(body?.saleMode),
    categoryId: text(body?.categoryId),
    isVisible: readBoolean(body?.isVisible),
  };
}

function renderNotFound(res) {
  return res.status(404).render('pages/admin/error', {
    layout: 'layouts/admin',
    title: 'Producto no encontrado · Merlin',
    pageTitle: 'Producto no encontrado',
    activeSection: 'productos',
    status: 404,
    heading: 'No encontramos el producto',
    message: 'El producto no existe o cambió de dirección. Volvé a la lista para continuar.',
  });
}

export function renderProductForm(
  res,
  {
    status = 200,
    product = null,
    values,
    errors = {},
    categoryTree,
    variantState = null,
  },
) {
  return res.status(status).render('pages/admin/products/form', {
    layout: 'layouts/admin',
    title: product ? `Editar ${product.name} · Merlin` : 'Nuevo producto · Merlin',
    pageTitle: product ? 'Editar producto' : 'Nuevo producto',
    activeSection: 'productos',
    product,
    values,
    formErrors: errors,
    categoryTree,
    noCategories: categoryTree.length === 0,
    saleModeOptions: SALE_MODE_OPTIONS,
    limits: FORM_LIMITS,
    variantState,
  });
}

/**
 * Valida el formulario y devuelve `{ errors, data }`.
 *
 * No genera el slug: en el alta lo hace `createProduct`, y al editar se
 * conserva el slug existente para no romper enlaces públicos.
 */
async function readProductForm(req) {
  const body = req.body ?? {};
  const errors = createFieldErrors();

  const name = errors.take(
    'name',
    readText(body.name, {
      required: true,
      maxLength: MAX_LENGTH.productName,
      label: 'El nombre',
    }),
  );

  const description = errors.take(
    'description',
    readText(body.description, {
      required: true,
      multiline: true,
      maxLength: MAX_LENGTH.productDescription,
      label: 'La descripción',
      requiredMessage: 'La descripción es obligatoria.',
    }),
  );

  const brand = emptyToNull(
    errors.take(
      'brand',
      readText(body.brand, {
        maxLength: MAX_LENGTH.brand,
        label: 'La marca',
      }),
    ),
  );

  const productType = emptyToNull(
    errors.take(
      'productType',
      readText(body.productType, {
        maxLength: MAX_LENGTH.productType,
        label: 'El tipo de producto',
      }),
    ),
  );

  const material = emptyToNull(
    errors.take(
      'material',
      readText(body.material, {
        maxLength: MAX_LENGTH.material,
        label: 'El material',
      }),
    ),
  );

  const sizeLabel = emptyToNull(
    errors.take(
      'sizeLabel',
      readText(body.sizeLabel, {
        maxLength: MAX_LENGTH.sizeLabel,
        label: 'La medida',
      }),
    ),
  );

  const recommendedNeedle = emptyToNull(
    errors.take(
      'recommendedNeedle',
      readText(body.recommendedNeedle, {
        maxLength: MAX_LENGTH.recommendedNeedle,
        label: 'La aguja recomendada',
      }),
    ),
  );

  const weightGrams = errors.take(
    'weightGrams',
    readInteger(body.weightGrams, {
      min: 1,
      max: MAX_WEIGHT_GRAMS,
      label: 'El peso',
    }),
  );

  const price = errors.take(
    'price',
    readPrice(body.price, { label: 'El precio' }),
  );

  const saleMode = errors.take(
    'saleMode',
    readEnum(body.saleMode, SALE_MODES, {
      label: 'La modalidad de venta',
      requiredMessage: 'La modalidad de venta es obligatoria.',
      invalidMessage: 'La modalidad de venta no es válida.',
    }),
  );

  let categoryId = null;
  const rawCategoryId = typeof body.categoryId === 'string' ? body.categoryId.trim() : '';

  if (!rawCategoryId) {
    errors.add('categoryId', 'La categoría es obligatoria.');
  } else {
    const parsedCategoryId = parseId(rawCategoryId);

    if (!parsedCategoryId) {
      errors.add('categoryId', 'La categoría seleccionada no es válida.');
    } else {
      const category = await getCategoryBasic(parsedCategoryId);

      if (!category) {
        errors.add('categoryId', 'La categoría seleccionada ya no existe.');
      } else {
        categoryId = parsedCategoryId;
      }
    }
  }

  return {
    errors,
    data: {
      name,
      description,
      brand,
      productType,
      material,
      sizeLabel,
      weightGrams,
      recommendedNeedle,
      price: price === null ? null : toDecimalString(price),
      saleMode,
      categoryId,
      isVisible: readBoolean(body.isVisible),
    },
  };
}

function parsePage(value) {
  return parseId(typeof value === 'string' ? value : '') ?? 1;
}

function buildListUrl({ search = '', categoryId = null, visibility = 'todas', page = 1 }) {
  const params = new URLSearchParams();

  if (search) params.set('q', search);
  if (categoryId) params.set('categoria', String(categoryId));
  if (visibility !== 'todas') params.set('visibilidad', visibility);
  if (page > 1) params.set('pagina', String(page));

  const query = params.toString();
  return `/admin/productos${query ? `?${query}` : ''}`;
}

function buildPagination({ total, page, totalPages, pageSize, search, categoryId, visibility }) {
  const rangeStart = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const rangeEnd = total === 0 ? 0 : Math.min(page * pageSize, total);

  const numbers = new Set([
    1,
    totalPages,
    page - 2,
    page - 1,
    page,
    page + 1,
    page + 2,
  ]);

  const sorted = [...numbers]
    .filter((number) => number >= 1 && number <= totalPages)
    .sort((left, right) => left - right);

  const items = [];
  let previous = 0;

  for (const number of sorted) {
    if (previous && number - previous > 1) {
      items.push({ type: 'ellipsis', key: `gap-${previous}-${number}` });
    }

    items.push({
      type: 'page',
      number,
      current: number === page,
      url: buildListUrl({ search, categoryId, visibility, page: number }),
    });
    previous = number;
  }

  return {
    total,
    page,
    totalPages,
    pageSize,
    rangeStart,
    rangeEnd,
    items,
    previousUrl:
      page > 1 ? buildListUrl({ search, categoryId, visibility, page: page - 1 }) : null,
    nextUrl:
      page < totalPages
        ? buildListUrl({ search, categoryId, visibility, page: page + 1 })
        : null,
  };
}

function categoryTreeHasId(categoryTree, id) {
  return categoryTree.some(
    (root) => root.id === id || root.children.some((child) => child.id === id),
  );
}

// ------------------------------------------------------------------- listado

router.get('/', async (req, res, next) => {
  try {
    const search =
      typeof req.query.q === 'string' ? req.query.q.trim().slice(0, MAX_LENGTH.productName) : '';
    const rawCategory = typeof req.query.categoria === 'string' ? req.query.categoria : '';
    const parsedCategoryId = parseId(rawCategory);
    const visibility =
      req.query.visibilidad === 'visibles' || req.query.visibilidad === 'ocultas'
        ? req.query.visibilidad
        : 'todas';
    const requestedPage = parsePage(req.query.pagina);
    const categoryTree = await getCategoryTree();
    const categoryId =
      parsedCategoryId && categoryTreeHasId(categoryTree, parsedCategoryId)
        ? parsedCategoryId
        : null;
    const result = await getProductList({
      search,
      categoryId,
      visibility,
      page: requestedPage,
    });

    return res.render('pages/admin/products/index', {
      layout: 'layouts/admin',
      title: 'Productos · Merlin',
      pageTitle: 'Productos',
      activeSection: 'productos',
      ...result,
      categoryTree,
      hasCategories: categoryTree.length > 0,
      hasFilters: Boolean(search || categoryId || visibility !== 'todas'),
      filters: {
        search,
        categoryId: categoryId ? String(categoryId) : '',
        visibility,
      },
      pagination: buildPagination({
        ...result,
        search,
        categoryId,
        visibility,
      }),
    });
  } catch (error) {
    return next(error);
  }
});

// --------------------------------------------------------------------- alta

router.get('/nuevo', async (req, res, next) => {
  try {
    const categoryTree = await getCategoryTree();
    const requestedCategory = parseId(
      typeof req.query.categoria === 'string' ? req.query.categoria : '',
    );
    const categoryId =
      requestedCategory && categoryTreeHasId(categoryTree, requestedCategory)
        ? String(requestedCategory)
        : '';

    return renderProductForm(res, {
      values: { ...DEFAULT_VALUES, categoryId },
      categoryTree,
    });
  } catch (error) {
    return next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { errors, data } = await readProductForm(req);
    const categoryTree = await getCategoryTree();
    const values = valuesFromBody(req.body);

    if (errors.hasErrors) {
      return renderProductForm(res, {
        status: 422,
        values,
        errors: errors.errors,
        categoryTree,
      });
    }

    const product = await createProduct(data);
    addSuccessFlash(
      req,
      `El producto "${product.name}" se creó correctamente. Ahora podés agregar sus variantes.`,
    );
    return res.redirect(303, `/admin/productos/${product.id}#variantes`);
  } catch (error) {
    return next(error);
  }
});

// ------------------------------------------------------------------ edición

router.get('/:id/eliminar', async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return renderNotFound(res);

    const product = await getProductDetail(id);
    if (!product) return renderNotFound(res);

    return res.render('pages/admin/products/delete', {
      layout: 'layouts/admin',
      title: `Eliminar ${product.name} · Merlin`,
      pageTitle: 'Eliminar producto',
      activeSection: 'productos',
      product,
      impact: {
        variants: product._count.variants,
        images: product._count.images,
        relatedOut: product._count.relatedTo,
        relatedIn: product._count.relatedFrom,
        relatedTotal: product._count.relatedTo + product._count.relatedFrom,
        featured: product._count.featuredIn,
      },
    });
  } catch (error) {
    return next(error);
  }
});

router.post('/:id/eliminar', async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return renderNotFound(res);

    const product = await getProductDetail(id);
    if (!product) return renderNotFound(res);

    try {
      await deleteProduct(id);
      addSuccessFlash(req, `El producto "${product.name}" se eliminó correctamente.`);
      return res.redirect(303, '/admin/productos');
    } catch (error) {
      if (error?.code === 'P2025') {
        addErrorFlash(req, 'El producto ya no existe o fue eliminado desde otra pestaña.');
        return res.redirect(303, '/admin/productos');
      }
      throw error;
    }
  } catch (error) {
    return next(error);
  }
});

router.post('/:id/visibilidad', async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return renderNotFound(res);

    const product = await getProductBasic(id);
    if (!product) return renderNotFound(res);

    const nextVisibility = !product.isVisible;
    await setProductVisibility(id, nextVisibility);

    const categoryIsPublic =
      product.category.isVisible &&
      (product.category.parentId === null || product.category.parent?.isVisible === true);

    if (!nextVisibility) {
      addSuccessFlash(
        req,
        `El producto "${product.name}" quedó oculto y ya no aparece en el catálogo público.`,
      );
    } else if (!categoryIsPublic) {
      addSuccessFlash(
        req,
        `El producto "${product.name}" quedó visible, pero seguirá oculto en el sitio mientras su categoría esté oculta.`,
      );
    } else {
      addSuccessFlash(req, `El producto "${product.name}" ahora es visible.`);
    }

    return res.redirect(303, '/admin/productos');
  } catch (error) {
    return next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return renderNotFound(res);

    const product = await getProductDetail(id);
    if (!product) return renderNotFound(res);

    return renderProductForm(res, {
      product,
      values: valuesFromProduct(product),
      categoryTree: await getCategoryTree(),
    });
  } catch (error) {
    return next(error);
  }
});

router.post('/:id', async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return renderNotFound(res);

    const product = await getProductDetail(id);
    if (!product) return renderNotFound(res);

    const { errors, data } = await readProductForm(req);
    const categoryTree = await getCategoryTree();
    const values = valuesFromBody(req.body);

    if (errors.hasErrors) {
      return renderProductForm(res, {
        status: 422,
        product,
        values,
        errors: errors.errors,
        categoryTree,
      });
    }

    await updateProduct(id, data);
    addSuccessFlash(req, `El producto "${data.name}" se actualizó correctamente.`);
    return res.redirect(303, '/admin/productos');
  } catch (error) {
    return next(error);
  }
});

export default router;
