/**
 * Administración de categorías y subcategorías.
 *
 * Reglas:
 * - máximo dos niveles;
 * - una subcategoría solo puede depender de una categoría principal;
 * - una categoría con subcategorías no puede convertirse en subcategoría;
 * - no se puede elegir a sí misma como padre;
 * - solo se elimina una categoría vacía, con confirmación previa y POST.
 *
 * Todas las escrituras llegan hasta acá después de `requireAdmin` y del
 * `validateCsrf` global montado en `routes/admin/index.js`.
 */

import { Router } from 'express';

import {
  canDeleteCategory,
  createCategory,
  deleteCategory,
  getCategoryBasic,
  getCategoryDetail,
  getCategoryIconOptions,
  getCategoryParentById,
  getCategoryParentOptions,
  getCategoryTree,
  isCategoryIconAllowed,
  setCategoryVisibility,
  updateCategory,
} from '../../data/admin/categories.js';
import {
  createFieldErrors,
  emptyToNull,
  MAX_LENGTH,
  MAX_SORT_ORDER,
  parseId,
  readBoolean,
  readInteger,
  readText,
} from '../../data/admin/validation.js';
import { addErrorFlash, addSuccessFlash } from '../../lib/flash.js';

const router = Router();

const DEFAULT_VALUES = Object.freeze({
  name: '',
  description: '',
  parentId: '',
  icon: '',
  sortOrder: '0',
  isVisible: true,
});

function valuesFromCategory(category) {
  return {
    name: category.name,
    description: category.description ?? '',
    parentId: category.parentId ? String(category.parentId) : '',
    icon: category.icon ?? '',
    sortOrder: String(category.sortOrder ?? 0),
    isVisible: category.isVisible,
  };
}

function valuesFromBody(body) {
  return {
    name: typeof body?.name === 'string' ? body.name : '',
    description: typeof body?.description === 'string' ? body.description : '',
    parentId: typeof body?.parentId === 'string' ? body.parentId : '',
    icon: typeof body?.icon === 'string' ? body.icon : '',
    sortOrder: typeof body?.sortOrder === 'string' ? body.sortOrder : '',
    isVisible: readBoolean(body?.isVisible),
  };
}

function renderNotFound(res) {
  return res.status(404).render('pages/admin/error', {
    layout: 'layouts/admin',
    title: 'Categoría no encontrada · Merlin',
    pageTitle: 'Categoría no encontrada',
    activeSection: 'categorias',
    status: 404,
    heading: 'No encontramos la categoría',
    message: 'La categoría no existe o cambió de dirección. Volvé a la lista para continuar.',
  });
}

function renderForm(
  res,
  {
    status = 200,
    category = null,
    values,
    errors = {},
    parentOptions,
    iconOptions,
  },
) {
  return res.status(status).render('pages/admin/categories/form', {
    layout: 'layouts/admin',
    title: category ? `Editar ${category.name} · Merlin` : 'Nueva categoría · Merlin',
    pageTitle: category ? 'Editar categoría' : 'Nueva categoría',
    activeSection: 'categorias',
    category,
    values,
    formErrors: errors,
    parentOptions,
    iconOptions,
    parentLocked: Boolean(category && category.children.length > 0),
  });
}

/**
 * Valida el formulario y devuelve `{ errors, data }`.
 *
 * No genera el slug: en el alta lo hace `createCategory`, y al editar se
 * conserva el slug existente para no romper enlaces públicos.
 */
async function readCategoryForm(req, { currentCategory = null } = {}) {
  const body = req.body ?? {};
  const errors = createFieldErrors();

  const name = errors.take(
    'name',
    readText(body.name, {
      required: true,
      maxLength: MAX_LENGTH.categoryName,
      label: 'El nombre',
    }),
  );

  const description = emptyToNull(
    errors.take(
      'description',
      readText(body.description, {
        multiline: true,
        maxLength: MAX_LENGTH.categoryDescription,
        label: 'La descripción',
      }),
    ),
  );

  const icon = errors.take(
    'icon',
    readText(body.icon, {
      maxLength: MAX_LENGTH.categoryIcon,
      label: 'El ícono',
    }),
  );

  if (icon && !isCategoryIconAllowed(icon, currentCategory?.icon ?? '')) {
    errors.add('icon', 'Elegí un ícono de la lista.');
  }

  const sortOrder =
    errors.take(
      'sortOrder',
      readInteger(body.sortOrder, {
        min: 0,
        max: MAX_SORT_ORDER,
        label: 'El orden',
      }),
    ) ?? 0;

  const isVisible = readBoolean(body.isVisible);

  let parentId = null;
  const rawParent = typeof body.parentId === 'string' ? body.parentId.trim() : '';

  if (rawParent) {
    const parsedParentId = parseId(rawParent);

    if (!parsedParentId) {
      errors.add('parentId', 'La categoría padre no es válida.');
    } else if (currentCategory && parsedParentId === currentCategory.id) {
      errors.add('parentId', 'Una categoría no puede ser su propia categoría padre.');
    } else if (currentCategory && currentCategory.children.length > 0) {
      errors.add(
        'parentId',
        'Esta categoría tiene subcategorías. Mové o eliminá las subcategorías antes de convertirla en una.',
      );
    } else {
      const parent = await getCategoryParentById(parsedParentId);

      if (!parent) {
        errors.add('parentId', 'La categoría padre ya no existe.');
      } else if (parent.parentId !== null) {
        errors.add(
          'parentId',
          'Solo se puede elegir una categoría principal como padre. El máximo es de dos niveles.',
        );
      } else {
        parentId = parent.id;
      }
    }
  }

  return {
    errors,
    data: {
      name,
      description,
      icon: emptyToNull(icon),
      parentId,
      sortOrder,
      isVisible,
    },
  };
}

// ------------------------------------------------------------------- listado

router.get('/', async (req, res, next) => {
  try {
    const categories = await getCategoryTree();
    const total = categories.reduce(
      (sum, category) => sum + 1 + category.children.length,
      0,
    );

    res.render('pages/admin/categories/index', {
      layout: 'layouts/admin',
      title: 'Categorías · Merlin',
      pageTitle: 'Categorías',
      activeSection: 'categorias',
      categories,
      total,
    });
  } catch (error) {
    next(error);
  }
});

// --------------------------------------------------------------------- alta

router.get('/nueva', async (req, res, next) => {
  try {
    const parentOptions = await getCategoryParentOptions();
    const requestedParent = parseId(req.query?.padre);
    const parentId =
      requestedParent && parentOptions.some((option) => option.id === requestedParent)
        ? String(requestedParent)
        : '';

    renderForm(res, {
      values: { ...DEFAULT_VALUES, parentId },
      parentOptions,
      iconOptions: getCategoryIconOptions(),
    });
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { errors, data } = await readCategoryForm(req);
    const parentOptions = await getCategoryParentOptions();
    const values = valuesFromBody(req.body);

    if (errors.hasErrors) {
      return renderForm(res, {
        status: 422,
        values,
        errors: errors.errors,
        parentOptions,
        iconOptions: getCategoryIconOptions(values.icon),
      });
    }

    const category = await createCategory(data);
    addSuccessFlash(req, `La categoría "${category.name}" se creó correctamente.`);
    return res.redirect(303, '/admin/categorias');
  } catch (error) {
    return next(error);
  }
});

// ------------------------------------------------------------------ edición

router.get('/:id/eliminar', async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return renderNotFound(res);

    const category = await getCategoryDetail(id);
    if (!category) return renderNotFound(res);

    return res.render('pages/admin/categories/delete', {
      layout: 'layouts/admin',
      title: `Eliminar ${category.name} · Merlin`,
      pageTitle: 'Eliminar categoría',
      activeSection: 'categorias',
      category,
      canDelete: canDeleteCategory(category),
    });
  } catch (error) {
    return next(error);
  }
});

router.post('/:id/eliminar', async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return renderNotFound(res);

    const category = await getCategoryDetail(id);
    if (!category) return renderNotFound(res);

    if (!canDeleteCategory(category)) {
      addErrorFlash(
        req,
        'No se puede eliminar la categoría mientras tenga productos o subcategorías asociadas.',
      );
      return res.redirect(303, `/admin/categorias/${id}/eliminar`);
    }

    try {
      await deleteCategory(id);
      addSuccessFlash(req, `La categoría "${category.name}" se eliminó correctamente.`);
      return res.redirect(303, '/admin/categorias');
    } catch (error) {
      if (error?.code === 'P2003') {
        addErrorFlash(
          req,
          'No se pudo eliminar la categoría porque todavía tiene productos o subcategorías asociadas.',
        );
        return res.redirect(303, `/admin/categorias/${id}/eliminar`);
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

    const category = await getCategoryBasic(id);
    if (!category) return renderNotFound(res);

    const nextVisibility = !category.isVisible;
    await setCategoryVisibility(id, nextVisibility);

    if (!nextVisibility) {
      addSuccessFlash(
        req,
        `La categoría "${category.name}" quedó oculta y ya no aparece en el catálogo público.`,
      );
    } else if (category.parent && !category.parent.isVisible) {
      addSuccessFlash(
        req,
        `La categoría "${category.name}" quedó visible, pero seguirá oculta en el sitio mientras su categoría principal esté oculta.`,
      );
    } else {
      addSuccessFlash(req, `La categoría "${category.name}" ahora es visible.`);
    }

    return res.redirect(303, '/admin/categorias');
  } catch (error) {
    return next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return renderNotFound(res);

    const category = await getCategoryDetail(id);
    if (!category) return renderNotFound(res);

    const parentOptions = await getCategoryParentOptions(id);

    return renderForm(res, {
      category,
      values: valuesFromCategory(category),
      parentOptions,
      iconOptions: getCategoryIconOptions(category.icon),
    });
  } catch (error) {
    return next(error);
  }
});

router.post('/:id', async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return renderNotFound(res);

    const category = await getCategoryDetail(id);
    if (!category) return renderNotFound(res);

    const { errors, data } = await readCategoryForm(req, { currentCategory: category });
    const parentOptions = await getCategoryParentOptions(id);
    const values = valuesFromBody(req.body);

    if (errors.hasErrors) {
      return renderForm(res, {
        status: 422,
        category,
        values,
        errors: errors.errors,
        parentOptions,
        iconOptions: getCategoryIconOptions(values.icon || category.icon),
      });
    }

    await updateCategory(id, data);
    addSuccessFlash(req, `La categoría "${data.name}" se actualizó correctamente.`);
    return res.redirect(303, '/admin/categorias');
  } catch (error) {
    return next(error);
  }
});

export default router;
