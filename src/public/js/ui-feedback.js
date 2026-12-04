/**
 * Estados de carga y selector público de variantes.
 *
 * Este archivo es progresivo: si JavaScript no carga, los formularios siguen
 * funcionando y el catálogo muestra el precio inicial de la primera variante.
 *
 * Los formularios optan por el estado de carga con `data-ui-loading`. El bloque
 * que se desenfoca se marca con `data-ui-loading-surface`; si no existe, se usa
 * el propio formulario.
 */

(function () {
  const priceFormatter = new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });

  /**
   * Componente Alpine para la ficha pública del producto.
   * Recibe los precios ya convertidos a número desde EJS.
   */
  window.variantPicker = function variantPicker(config) {
    const variants = Array.isArray(config?.variants) ? config.variants : [];

    return {
      selected: config?.initialId ?? variants[0]?.id ?? null,
      variants,
      basePrice: Number(config?.basePrice ?? 0),

      get selectedVariant() {
        return (
          this.variants.find(
            (variant) => String(variant.id) === String(this.selected),
          ) ??
          this.variants[0] ??
          null
        );
      },

      get currentPrice() {
        return this.selectedVariant?.priceOverride ?? this.basePrice;
      },

      get formattedPrice() {
        return priceFormatter.format(Number(this.currentPrice));
      },
    };
  };

  function resetForm(form) {
    const surface = form.closest('[data-ui-loading-surface]') || form;

    surface.classList.remove('is-loading');
    surface.removeAttribute('aria-busy');

    form.querySelectorAll('[data-ui-loading-disabled]').forEach((button) => {
      button.disabled = false;
      button.classList.remove('is-loading');
      button.removeAttribute('aria-busy');
      button.removeAttribute('data-ui-loading-disabled');

      button.querySelectorAll('[data-ui-spinner]').forEach((spinner) => {
        spinner.remove();
      });
    });

    delete form.dataset.uiSubmitting;
  }

  document.addEventListener('submit', (event) => {
    const form = event.target;
    if (!(form instanceof HTMLFormElement)) return;
    if (!form.matches('[data-ui-loading]')) return;

    if (form.dataset.uiSubmitting === 'true') {
      event.preventDefault();
      return;
    }

    form.dataset.uiSubmitting = 'true';

    const surface = form.closest('[data-ui-loading-surface]') || form;
    surface.classList.add('is-loading');
    surface.setAttribute('aria-busy', 'true');

    const submitter =
      event.submitter ||
      form.querySelector('button[type="submit"]:not(:disabled), input[type="submit"]:not(:disabled)');

    if (!submitter) return;

    submitter.disabled = true;
    submitter.classList.add('is-loading');
    submitter.setAttribute('aria-busy', 'true');
    submitter.setAttribute('data-ui-loading-disabled', 'true');

    if (submitter.tagName === 'BUTTON' && !submitter.querySelector('[data-ui-spinner]')) {
      const spinner = document.createElement('span');
      spinner.className = 'ui-spinner';
      spinner.setAttribute('aria-hidden', 'true');
      spinner.setAttribute('data-ui-spinner', 'true');
      submitter.prepend(spinner);
    }
  });

  // Al volver con el botón “atrás”, el navegador puede restaurar el estado
  // previo al envío. Limpiamos los indicadores para no dejar botones bloqueados.
  window.addEventListener('pageshow', () => {
    document
      .querySelectorAll('[data-ui-loading][data-ui-submitting="true"]')
      .forEach((form) => resetForm(form));
  });
})();
