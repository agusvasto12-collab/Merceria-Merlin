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
const siteUrl = (safeHttpUrl(process.env.SITE_URL) || 'http://localhost:3001').replace(/\/+$/, '');

const nodeEnv = process.env.NODE_ENV ?? 'development';
const isProd = nodeEnv === 'production';
const sessionSecret = (process.env.SESSION_SECRET ?? '').trim();

// El secreto firma la cookie de sesión. En producción es obligatorio y nunca
// debe quedar un valor por defecto: si falta, el servidor no debe arrancar.
if (sessionSecret && sessionSecret.length < 32) {
  throw new Error(
    'SESSION_SECRET debe tener al menos 32 caracteres. Generá uno nuevo con: node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'hex\'))"',
  );
}

if (isProd && !sessionSecret) {
  throw new Error('SESSION_SECRET es obligatorio en producción. Configuralo en las variables de Render.');
}

if (!sessionSecret) {
  console.warn(
    '[config] SESSION_SECRET vacío: se usa un valor solo para desarrollo local. Completalo en .env antes de desplegar.',
  );
}

// Cloudinary es opcional: si falta alguna credencial, la carga de fotos queda
// deshabilitada pero el resto del sitio sigue funcionando. Nunca imprimimos los
// valores para no filtrar el secreto en los logs.
const cloudinaryCloudName = (process.env.CLOUDINARY_CLOUD_NAME ?? '').trim();
const cloudinaryApiKey = (process.env.CLOUDINARY_API_KEY ?? '').trim();
const cloudinaryApiSecret = (process.env.CLOUDINARY_API_SECRET ?? '').trim();
const cloudinaryValues = [cloudinaryCloudName, cloudinaryApiKey, cloudinaryApiSecret];
const cloudinaryConfigured = cloudinaryValues.every(Boolean);

if (cloudinaryValues.some(Boolean) && !cloudinaryConfigured) {
  console.warn(
    '[config] Cloudinary incompleto: la carga de fotos quedará deshabilitada hasta completar CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY y CLOUDINARY_API_SECRET.',
  );
}

/**
 * Configuración general leída desde variables de entorno.
 * Las claves se completan en etapas posteriores (base de datos, Cloudinary).
 */
export const env = {
  nodeEnv,
  isProd,
  // Mientras el sitio sea un esqueleto, evitamos que Google lo indexe.
  isIndexable: process.env.SITE_INDEXABLE === 'true',
  port: toPositiveInt(process.env.PORT, 3001),
  siteUrl,
  whatsappNumber,
  whatsappUrl: whatsappNumber ? `https://wa.me/${whatsappNumber}` : '',
  instagramUrl: safeHttpUrl(process.env.INSTAGRAM_URL),
  // Cadena pooled de Neon. La usa el cliente de Prisma en tiempo de ejecución.
  // Las migraciones usan DIRECT_URL desde prisma.config.ts.
  databaseUrl: (process.env.DATABASE_URL ?? '').trim(),
  // Secreto usado por express-session. Nunca se expone al cliente.
  sessionSecret: sessionSecret || 'merlin-development-only-session-secret',
  // Credenciales de Cloudinary. El secreto es solo para el servidor: no debe
  // renderizarse en vistas, respuestas ni logs. `isConfigured` permite que las
  // rutas de fotos se deshabiliten sin romper el resto de la aplicación.
  cloudinary: {
    cloudName: cloudinaryCloudName,
    apiKey: cloudinaryApiKey,
    apiSecret: cloudinaryApiSecret,
    isConfigured: cloudinaryConfigured,
  },
};
