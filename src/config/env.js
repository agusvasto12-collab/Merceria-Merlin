import 'dotenv/config';

function toPositiveInt(value, fallback) {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function digitsOnly(value) {
  return String(value ?? '').replace(/\D/g, '');
}

function safeHttpUrl(value) {
  if (!value) return '';

  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) ? url.toString() : '';
  } catch {
    return '';
  }
}

const whatsappNumber = digitsOnly(process.env.WHATSAPP_NUMBER);
const siteUrl = (safeHttpUrl(process.env.SITE_URL) || 'http://localhost:3000').replace(/\/+$/, '');

/**
 * Configuración general leída desde variables de entorno.
 * Las claves se completan en etapas posteriores (base de datos, sesión, Cloudinary).
 */
export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  isProd: process.env.NODE_ENV === 'production',
  // Mientras el sitio sea un esqueleto, evitamos que Google lo indexe.
  isIndexable: process.env.SITE_INDEXABLE === 'true',
  port: toPositiveInt(process.env.PORT, 3000),
  siteUrl,
  whatsappNumber,
  whatsappUrl: whatsappNumber ? `https://wa.me/${whatsappNumber}` : '',
  instagramUrl: safeHttpUrl(process.env.INSTAGRAM_URL),
};
