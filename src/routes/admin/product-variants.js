/**
 * Administración de variantes de un producto.
 *
 * Las rutas se montan como `/admin/productos/:productId/variantes` y usan
 * `mergeParams` para leer el producto. Todas las escrituras llegan después de
 * `requireAdmin` y del `validateCsrf` global.
 *
 * El formulario de alta y edición vive en la ficha del producto. Si una
 * validación falla, se vuelve a renderizar esa ficha con el formulario de la
 * variante abierto y sus errores por campo.
 */

import { Router } from 'express';

import { getCategoryTree } from '../../data/admin/categories.js';
import {
  createVariant,
  deleteVariant,
  getProductForVariants,
  getVariantForProduct,
  isVariantNameTaken,
  moveVariant,
  setVariantVisibility,
  updateVariant,
} from '../../data/admin/product-variants.js';
import { getProductDetail } from '../../data/admin/products.js';
import {
  createFieldErrors,
  emptyToNull,
  MAX_LENGTH,
  parseId,
  readBoolean,
  readPrice,
  readText,
  toDecimalString,
} from '../../data/admin/validation.js';
import { addErrorFlash, addSuccessFlash } from '../../lib/flash.js';
import { renderProductForm, valuesFromProduct } from './products.js';

const router = Router({ mergeParams: true });

function text(value) {
  return typeof value === 'string' ? value : '';
}

function valuesFromBody(body) {
  return {
    name: text(body?.name),
    code: text(body?.code),
    priceMode: body?.priceMode === 'custom' ? 'custom' : 'inherit',
    priceOverride: text(body?.priceOverride),
    isVisible: readBoolean(body?.isVisible),
  };
}

function renderNotFound(res, message = 'La variante no existe o cambió de dirección.') {
  return res.status(404).render('pages/admin/error', {
    layout: 'layouts/admin',
    title: 'Variante no encontrada · Merlin',
    pageTitle: 'Variante no encontrada',
    activeSection: 'productos',
    status: 404,
    heading: 'No encontramos la variante',
    message,
  });
}

async function renderVariantError(
  res,
  { productId, status = 422, variantState },
) {
  const product = await getProductDetail(productId);
  if (!product) {
    return renderNotFound(res, 'El producto no existe o cambió de dirección.');
  }

  return renderProductForm(res, {
    status,
    product,
    values: valuesFromProduct(product),
    categoryTree: await getCategoryTree(),
    variantState,
  });
}

/**
 * Valida el formulario de una variante.
 *
 * Devuelve `{ errors, data }`. El nombre se normaliza y se compara con las
 * demás variantes del producto sin distinguir mayúsculas/minúsculas.
 */
async function readVariantForm(req, { productId, variantId = null }) {
  const body = req.body ?? {};
  const errors = createFieldErrors();

  const name = errors.take(
    'name',
    readText(body.name, {
      required: true,
      maxLength: MAX_LENGTH.variantName,
      label: 'El nombre',
    }),
  );

  const code = emptyToNull(
    errors.take(
      'code',
      readText(body.code, {
        maxLength: MAX_LENGTH.variantCode,
        label: 'El código',
      }),
    ),
  );

  const priceMode = body.priceMode === 'custom' ? 'custom' : 'inherit';
  let priceOverride = null;

  if (priceMode === 'custom') {
    const price = errors.take(
      'priceOverride',
      readPrice(body.priceOverride, {
        required: true,
        label: 'El precio propio',
      }),
    );
    priceOverride = price === null ? null : toDecimalString(price);
  }

  const isVisible = readBoolean(body.isVisible);

  if (name && !errors.errors.name) {
    const taken = await isVariantNameTaken(productId, name, variantId);
    if (taken) {
      errors.add('name', 'Ya existe una variante con ese nombre en este producto.');
    }
  }

  return {
    errors,
    data: {
      name,
      code,
      priceOverride,
      isVisible,
    },
  };
}

function parseProductId(req) {
  return parseId(req.params.productId);
}

function parseVariantId(req) {
  return parseId(req.params.variantId);
}

function variantFormState(mode, values, errors, variantId = null) {
  return {
    mode,
    variantId,
    values,
    errors,
  };
}

function redirectToVariants(res, productId) {
  return res.redirect(303, `/admin/productos/${productId}#variantes`);
}

// --------------------------------------------------------------------- alta

router.post('/', async (req, res, next) => {
  try {
    const productId = parseProductId(req);
    if (!productId) return renderNotFound(res);

    const product = await getProductForVariants(productId);
    if (!product) {
      return renderNotFound(res, 'El producto no existe o cambió de dirección.');
    }

    const { errors, data } = await readVariantForm(req, { productId });

    if (errors.hasErrors) {
      return renderVariantError(res, {
        productId,
        variantState: variantFormState(
          'create',
          valuesFromBody(req.body),
          errors.errors,
        ),
      });
    }

    const variant = await createVariant(productId, data);
    addSuccessFlash(
      req,
      `La variante "${variant.name}" de "${product.name}" se creó correctamente.`,
    );
    return redirectToVariants(res, productId);
  } catch (error) {
    if (error?.code === 'P2002') {
      const productId = parseProductId(req);
      if (!productId) return renderNotFound(res);
      return renderVariantError(res, {
        productId,
        variantState: variantFormState(
          'create',
          valuesFromBody(req.body),
          { name: ['Ya existe una variante con ese nombre en este producto.'] },
        ),
      });
    }
    return next(error);
  }
});

// ------------------------------------------------------------------ edición

router.post('/:variantId', async (req, res, next) => {
  try {
    const productId = parseProductId(req);
    const variantId = parseVariantId(req);
    if (!productId || !variantId) return renderNotFound(res);

    const product = await getProductForVariants(productId);
    if (!product) {
      return renderNotFound(res, 'El producto no existe o cambió de dirección.');
    }

    const variant = await getVariantForProduct(productId, variantId);
    if (!variant) return renderNotFound(res);

    const { errors, data } = await readVariantForm(req, {
      productId,
      variantId,
    });

    if (errors.hasErrors) {
      return renderVariantError(res, {
        productId,
        variantState: variantFormState(
          'edit',
          valuesFromBody(req.body),
          errors.errors,
          variantId,
        ),
      });
    }

    const updated = await updateVariant(variantId, data);
    addSuccessFlash(
      req,
      `La variante "${updated.name}" de "${product.name}" se actualizó correctamente.`,
    );
    return redirectToVariants(res, productId);
  } catch (error) {
    if (error?.code === 'P2002') {
      const productId = parseProductId(req);
      const variantId = parseVariantId(req);
      if (!productId || !variantId) return renderNotFound(res);
      return renderVariantError(res, {
        productId,
        variantState: variantFormState(
          'edit',
          valuesFromBody(req.body),
          { name: ['Ya existe una variante con ese nombre en este producto.'] },
          variantId,
        ),
      });
    }
    return next(error);
  }
});

// --------------------------------------------------------------- visibilidad

router.post('/:variantId/visibilidad', async (req, res, next) => {
  try {
    const productId = parseProductId(req);
    const variantId = parseVariantId(req);
    if (!productId || !variantId) return renderNotFound(res);

    const product = await getProductForVariants(productId);
    if (!product) {
      return renderNotFound(res, 'El producto no existe o cambió de dirección.');
    }

    const variant = await getVariantForProduct(productId, variantId);
    if (!variant) return renderNotFound(res);

    const nextVisibility = !variant.isVisible;
    await setVariantVisibility(variantId, nextVisibility);

    if (!nextVisibility) {
      addSuccessFlash(
        req,
        `La variante "${variant.name}" quedó oculta y ya no aparece en el sitio.`,
      );
    } else if (!product.isVisible) {
      addSuccessFlash(
        req,
        `La variante "${variant.name}" quedó visible, pero seguirá oculta en el sitio mientras el producto esté oculto.`,
      );
    } else {
      addSuccessFlash(req, `La variante "${variant.name}" ahora es visible.`);
    }

    return redirectToVariants(res, productId);
  } catch (error) {
    return next(error);
  }
});

// -------------------------------------------------------------------- orden

router.post('/:variantId/mover', async (req, res, next) => {
  try {
    const productId = parseProductId(req);
    const variantId = parseVariantId(req);
    if (!productId || !variantId) return renderNotFound(res);

    const product = await getProductForVariants(productId);
    if (!product) {
      return renderNotFound(res, 'El producto no existe o cambió de dirección.');
    }

    const variant = await getVariantForProduct(productId, variantId);
    if (!variant) return renderNotFound(res);

    const direction = req.body?.direction === 'down' ? 'down' : 'up';
    const result = await moveVariant(productId, variantId, direction);

    if (result.reason === 'missing') return renderNotFound(res);

    if (result.reason === 'edge') {
      addErrorFlash(
        req,
        direction === 'up'
          ? 'La variante ya está al principio de la lista.'
          : 'La variante ya está al final de la lista.',
      );
    } else {
      addSuccessFlash(
        req,
        `La variante "${variant.name}" se movió ${direction === 'up' ? 'hacia arriba' : 'hacia abajo'}.`,
      );
    }

    return redirectToVariants(res, productId);
  } catch (error) {
    return next(error);
  }
});

// ---------------------------------------------------------------- eliminación

router.get('/:variantId/eliminar', async (req, res, next) => {
  try {
    const productId = parseProductId(req);
    const variantId = parseVariantId(req);
    if (!productId || !variantId) return renderNotFound(res);

    const product = await getProductForVariants(productId);
    if (!product) {
      return renderNotFound(res, 'El producto no existe o cambió de dirección.');
    }

    const variant = await getVariantForProduct(productId, variantId);
    if (!variant) return renderNotFound(res);

    return res.render('pages/admin/products/variant-delete', {
      layout: 'layouts/admin',
      title: `Eliminar ${variant.name} · Merlin`,
      pageTitle: 'Eliminar variante',
      activeSection: 'productos',
      product,
      variant,
    });
  } catch (error) {
    return next(error);
  }
});

router.post('/:variantId/eliminar', async (req, res, next) => {
  try {
    const productId = parseProductId(req);
    const variantId = parseVariantId(req);
    if (!productId || !variantId) return renderNotFound(res);

    const product = await getProductForVariants(productId);
    if (!product) {
      return renderNotFound(res, 'El producto no existe o cambió de dirección.');
    }

    const variant = await getVariantForProduct(productId, variantId);
    if (!variant) return renderNotFound(res);

    try {
      await deleteVariant(variantId);
      addSuccessFlash(
        req,
        `La variante "${variant.name}" de "${product.name}" se eliminó correctamente.`,
      );
      return redirectToVariants(res, productId);
    } catch (error) {
      if (error?.code === 'P2025') {
        addErrorFlash(
          req,
          'La variante ya no existe o fue eliminada desde otra pestaña.',
        );
        return redirectToVariants(res, productId);
      }
      throw error;
    }
  } catch (error) {
    return next(error);
  }
});

export default router;
