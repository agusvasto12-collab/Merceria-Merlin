/**
 * Formato de precios y textos de venta.
 *
 * Los precios se guardan como Decimal en PostgreSQL y llegan a la app como
 * un objeto de Prisma. Acá los convertimos a número y los mostramos con
 * formato argentino: $ 8.500.
 */

const priceFormatter = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export const SALE_MODE_LABELS = {
  UNIT: 'por unidad',
  SKEIN: 'por ovillo',
  PER_100_GRAMS: 'por 100 gramos',
  PER_METER: 'por metro',
};

export function formatPrice(value) {
  if (value === null || value === undefined || value === '') return '';

  const amount = Number(value);
  if (!Number.isFinite(amount)) return '';

  return priceFormatter.format(amount);
}

export function formatSaleMode(mode) {
  return SALE_MODE_LABELS[mode] ?? '';
}

/**
 * Precio de una variante: usa su precio propio si existe y, si no,
 * hereda el precio base del producto.
 */
export function getVariantPrice(product, variant) {
  return variant?.priceOverride ?? product.price;
}

/**
 * Precio mínimo y máximo entre las variantes visibles.
 * Si el producto no tiene variantes, usa el precio base.
 */
export function getPriceRange(product) {
  const visibleVariants = (product.variants ?? []).filter(
    (variant) => variant.isVisible !== false,
  );

  const prices = visibleVariants.map((variant) => Number(getVariantPrice(product, variant)));

  if (prices.length === 0) prices.push(Number(product.price));

  return {
    min: Math.min(...prices),
    max: Math.max(...prices),
  };
}

/**
 * Texto de precio para las tarjetas:
 * - un solo precio: "$ 8.500"
 * - precios distintos: "Desde $ 8.500"
 */
export function formatProductPrice(product) {
  const { min, max } = getPriceRange(product);
  return min === max ? formatPrice(min) : `Desde ${formatPrice(min)}`;
}
