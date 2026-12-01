# Merlin Mercería & Lanera — Catálogo digital

Sitio web del catálogo digital de Merlin, mercería y lanera de Castelar, Buenos Aires.

> **Estado:** etapa 1 de 8 — esqueleto visual y base del proyecto.
> Todavía no hay productos cargados, base de datos ni panel administrativo.

## Qué incluye esta etapa

- Servidor Express con vistas EJS y un layout general.
- Tailwind CSS con una paleta propia (malva, violeta, lila, blanco).
- Alpine.js para el menú móvil.
- Página principal con banner, categorías y espacio para destacados.
- Páginas provisorias de categoría y buscador.
- Páginas de error 404 y 500.
- Diseño responsive probado entre 320 px y 1440 px.
- Variables de entorno preparadas para las próximas etapas.
- Configuración de seguridad básica con Helmet.
- Proyecto listo para publicar en Render.

## Tecnologías

| Pieza | Versión |
| --- | --- |
| Node.js | 22 o superior |
| Express | 5 |
| EJS | 3 |
| Tailwind CSS | 4 |
| Alpine.js | 3 (servido localmente) |
| PostgreSQL + Prisma | Etapa 2 |
| Cloudinary | Etapa 5 |

## Requisitos

- Node.js 22 o superior.
- npm.
- Una terminal (PowerShell, Git Bash o la de VS Code).

## Ejecutar en local

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

Abrí <http://localhost:3000>.

`npm run dev` levanta dos procesos en paralelo:

1. El servidor con recarga automática (`node --watch`).
2. Tailwind en modo observación, que regenera el CSS al guardar una vista.

Si el CSS no aparece, asegurate de que `npm run dev` esté corriendo o ejecutá `npm run build`.

### Scripts disponibles

| Comando | Para qué sirve |
| --- | --- |
| `npm run dev` | Servidor + Tailwind en modo desarrollo. |
| `npm run dev:server` | Solo el servidor, con recarga automática. |
| `npm run dev:css` | Solo Tailwind, observando cambios. |
| `npm run build` | Genera el CSS minificado para producción. |
| `npm start` | Arranca el servidor en modo producción. |

## Estructura del proyecto

```text
merlin/
├─ assets/
│  └─ css/main.css          # Entrada de Tailwind y estilos base
├─ prisma/                  # Se agrega en la etapa 2
├─ src/
│  ├─ server.js             # Arranca el servidor HTTP
│  ├─ app.js                # Configura Express, seguridad y rutas
│  ├─ config/env.js         # Lee y valida las variables de entorno
│  ├─ data/
│  │  ├─ site.js            # Nombre, descripción y categorías provisorias
│  │  └─ icons.js           # Íconos SVG del sitio
│  ├─ routes/public.js      # Rutas públicas (home, categoría, buscar)
│  ├─ public/
│  │  ├─ css/               # CSS generado por Tailwind (no se versiona)
│  │  ├─ img/               # Logo provisorio, favicon e ilustración
│  │  └─ js/vendor/         # Alpine.js servido localmente
│  └─ views/
│     ├─ layouts/main.ejs   # HTML general de todas las páginas
│     ├─ partials/          # Header, footer, logo, buscador, íconos...
│     └─ pages/             # Home, categoría, buscador, 404 y error
├─ .env.example             # Plantilla de variables (sin claves reales)
├─ .gitignore
├─ package.json
└─ README.md
```

### Para qué sirve cada carpeta

- **`assets/css`**: el archivo fuente de Tailwind. No es el CSS que se sirve.
- **`src`**: todo el código del servidor y las vistas.
- **`src/config`**: configuración centralizada (por ahora, variables de entorno).
- **`src/data`**: contenido provisorio que luego vendrá de la base de datos.
- **`src/routes`**: define qué URL responde cada página.
- **`src/public`**: archivos estáticos que el navegador descarga (CSS, imágenes, JS).
- **`src/views`**: plantillas EJS separadas en layout, partials y páginas.
- **`prisma`**: se crea en la etapa 2 para el modelo de datos.

## Variables de entorno

El archivo `.env` no se sube a GitHub. En Render se cargan desde el panel del servicio.

| Variable | Para qué | Estado |
| --- | --- | --- |
| `NODE_ENV` | `development` o `production`. | Activa |
| `PORT` | Puerto local. En Render lo define la plataforma. | Activa |
| `SITE_URL` | URL pública del sitio, sin barra final. | Activa |
| `SITE_INDEXABLE` | `true` para permitir que Google indexe el sitio. | Activa |
| `WHATSAPP_NUMBER` | Número internacional, solo dígitos (ej. `5491122334455`). | Opcional |
| `INSTAGRAM_URL` | URL completa del perfil. | Opcional |
| `DATABASE_URL` | Conexión a PostgreSQL (Neon). | Etapa 2 |
| `SESSION_SECRET` | Secreto de las sesiones del admin. | Etapa 4 |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Cuenta inicial del administrador. | Etapa 4 |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | Subida de fotos. | Etapa 5 |

Notas:

- Si `WHATSAPP_NUMBER` está vacío, el botón flotante **no se muestra**.
- Si `INSTAGRAM_URL` está vacío, el acceso a Instagram **no se muestra**.
- No inventamos datos de contacto: el sitio queda sin ellos hasta que se configuren.
- Mientras `SITE_INDEXABLE=false`, todas las páginas llevan `noindex`.

## Cómo probar que funciona

1. Abrí <http://localhost:3000> y verificá el header, el banner, las categorías y los destacados.
2. Probá el menú hamburguesa en una pantalla angosta (DevTools → modo responsive).
3. Buscá algo desde el header: debe abrir `/buscar?q=...`.
4. Entrá a una categoría: `/categoria/lanas` debe mostrar la página provisoria.
5. Visitá una URL inexistente: debe aparecer la página 404.
6. Si configurás `WHATSAPP_NUMBER` y reiniciás, aparece el botón flotante.

## Publicar en Render

1. Creá un repositorio en GitHub y subí el proyecto.
2. En Render: **New → Web Service** y conectá el repositorio.
3. Configuración:
   - **Runtime:** Node.
   - **Build Command:** `npm ci && npm run build`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/`
4. Variables de entorno:
   - `NODE_ENV=production`
   - `SITE_URL=https://tu-sitio.onrender.com` (sin barra final)
   - `SITE_INDEXABLE=false` hasta el lanzamiento
5. Deploy. Render instala las dependencias, compila Tailwind y arranca el servidor.

El plan gratuito de Render duerme el servicio después de 15 minutos sin visitas. La primera
carga puede tardar entre 30 y 60 segundos. Para un negocio real conviene pasar al plan pago
antes de difundir la web.

## Notas técnicas

- **Alpine.js** se sirve desde `src/public/js/vendor/alpine.min.js` (v3.17.6, MIT). No depende de un CDN.
- **CSP**: Helmet permite Google Fonts y las imágenes de Cloudinary; el resto queda restringido al propio sitio.
- **CSS generado**: `src/public/css/main.css` está en `.gitignore` y se crea con `npm run build`.
- **Contenido provisorio**: las categorías y textos están en `src/data/site.js`; se reemplazan por datos de la base en la etapa 2.
- **Título y SEO**: cada ruta pasa su propio título y descripción al layout.

## Próxima etapa

Etapa 2: conectar Neon, crear el esquema Prisma (categorías, productos, variantes y fotos) y
cargar un seed con datos de ejemplo para empezar a construir el catálogo real.
