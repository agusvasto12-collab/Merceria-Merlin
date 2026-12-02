# Merlin Mercería & Lanera — Catálogo digital

Sitio web del catálogo digital de Merlin, mercería y lanera de Castelar, Buenos Aires.

> **Estado:** etapa 2 de 8 — base de datos diseñada, migrada y con datos de prueba.
> El catálogo público todavía no lee de la base: eso se conecta en la etapa 3.
> Tampoco existe todavía el panel administrativo.

## Qué incluye el proyecto

### Etapa 1

- Servidor Express con vistas EJS y un layout general.
- Tailwind CSS con una paleta propia (malva, violeta, lila, blanco).
- Alpine.js para el menú móvil.
- Página principal con banner, categorías y espacio para destacados.
- Páginas provisorias de categoría y buscador.
- Páginas de error 404 y 500.
- Diseño responsive probado entre 320 px y 1440 px.
- Configuración de seguridad básica con Helmet.
- Proyecto preparado para publicar en Render.

### Etapa 2

- PostgreSQL en Neon.
- Prisma ORM 7 con el adaptador oficial de Neon.
- Migración inicial versionada en `prisma/migrations`.
- Modelo de categorías con subcategorías.
- Productos, variantes con precio heredado, fotografías, relacionados y administrador.
- Banner y secciones destacadas con fechas de publicación.
- Seed con categorías y productos ficticios para probar todo.
- Scripts para migrar, sembrar y abrir Prisma Studio.

## Tecnologías

| Pieza | Versión |
| --- | --- |
| Node.js | 22 o superior |
| Express | 5 |
| EJS | 3 |
| Tailwind CSS | 4 |
| Alpine.js | 3 (servido localmente) |
| PostgreSQL | Neon |
| Prisma ORM | 7.10 |
| Cloudinary | Etapa 5 |

## Requisitos

- Node.js 22 o superior.
- npm.
- Una cuenta de Neon con un proyecto y una base de datos.
- Una terminal (PowerShell, Git Bash o la de VS Code).

## Ejecutar en local

```powershell
npm install
Copy-Item .env.example .env
```

Completá en `.env` las dos cadenas de Neon (ver más abajo) y después:

```powershell
npm run db:deploy
npm run db:seed
npm run dev
```

Abrí <http://localhost:3001>.

`npm run dev` levanta dos procesos en paralelo:

1. El servidor con recarga automática (`tsx watch`).
2. Tailwind en modo observación, que regenera el CSS al guardar una vista.

Si el CSS no aparece, asegurate de que `npm run dev` esté corriendo o ejecutá `npm run build`.

### Scripts disponibles

| Comando | Para qué sirve |
| --- | --- |
| `npm run dev` | Servidor + Tailwind en modo desarrollo. |
| `npm run dev:server` | Solo el servidor, con recarga automática. |
| `npm run dev:css` | Solo Tailwind, observando cambios. |
| `npm run build` | Genera el cliente de Prisma y el CSS minificado. |
| `npm start` | Arranca el servidor en modo normal. |
| `npm run db:validate` | Verifica que `schema.prisma` sea válido. |
| `npm run db:generate` | Genera el cliente de Prisma en `src/generated/prisma`. |
| `npm run db:migrate` | Crea una migración nueva en desarrollo. |
| `npm run db:deploy` | Aplica las migraciones existentes (también en producción). |
| `npm run db:seed` | Carga los datos ficticios de demostración. |
| `npm run db:studio` | Abre Prisma Studio para ver y editar los datos. |

## Estructura del proyecto

```text
merlin/
├─ assets/
│  └─ css/main.css              # Entrada de Tailwind y estilos base
├─ prisma/
│  ├─ schema.prisma             # Modelos y relaciones de la base
│  ├─ seed.js                   # Comando que ejecuta el seed
│  ├─ seed-data.js              # Datos ficticios reutilizables
│  └─ migrations/
│     ├─ migration_lock.toml
│     └─ 20261201234500_init/
│        └─ migration.sql       # Migración inicial
├─ prisma.config.ts             # Configuración del CLI de Prisma
├─ src/
│  ├─ server.js                 # Arranca el servidor HTTP
│  ├─ app.js                    # Configura Express, seguridad y rutas
│  ├─ config/env.js             # Lee y valida las variables de entorno
│  ├─ lib/prisma.js             # Cliente único de Prisma + Neon
│  ├─ data/
│  │  ├─ site.js                # Contenido provisorio de la etapa 1
│  │  └─ icons.js               # Íconos SVG del sitio
│  ├─ routes/public.js          # Rutas públicas (home, categoría, buscar)
│  ├─ public/
│  │  ├─ css/                   # CSS generado por Tailwind (no se versiona)
│  │  ├─ img/                   # Logo, favicon e ilustración
│  │  └─ js/vendor/             # Alpine.js servido localmente
│  ├─ generated/prisma/         # Cliente generado (no se versiona)
│  └─ views/
│     ├─ layouts/main.ejs       # HTML general de todas las páginas
│     ├─ partials/              # Header, footer, logo, buscador, íconos...
│     └─ pages/                 # Home, categoría, buscador, 404 y error
├─ .env.example                 # Plantilla de variables (sin claves reales)
├─ .gitignore
├─ package.json
└─ README.md
```

### Para qué sirve cada carpeta

- **`assets/css`**: el archivo fuente de Tailwind. No es el CSS que se sirve.
- **`prisma`**: el esquema, las migraciones y el seed de la base.
- **`prisma/migrations`**: el historial SQL. Se versiona en Git.
- **`src`**: todo el código del servidor y las vistas.
- **`src/config`**: configuración centralizada (variables de entorno).
- **`src/lib`**: clientes compartidos; por ahora, el de Prisma.
- **`src/data`**: contenido provisorio de la etapa 1 que se reemplaza en la etapa 3.
- **`src/routes`**: define qué URL responde cada página.
- **`src/public`**: archivos estáticos que descarga el navegador.
- **`src/generated`**: cliente de Prisma generado automáticamente. No se versiona.
- **`src/views`**: plantillas EJS separadas en layout, partials y páginas.

## Base de datos

### Tablas y relaciones

| Tabla | Función |
| --- | --- |
| `Category` | Categorías principales y subcategorías mediante `parentId`. |
| `Product` | Datos del producto, precio base y modalidad de venta. |
| `ProductVariant` | Colores, modelos o medidas. Puede tener precio propio. |
| `ProductImage` | Fotos generales o de una variante, con URL de Cloudinary. |
| `RelatedProduct` | Relación manual y dirigida entre dos productos. |
| `AdminUser` | Cuenta inicial del administrador (sin login todavía). |
| `HomeBanner` | Banner principal con fechas de publicación. |
| `FeaturedSection` | Sección de destacados con título, descripción y fechas. |
| `FeaturedProduct` | Productos de cada sección, en un orden manual. |

Reglas principales:

- Una categoría puede tener una categoría padre. El panel limitará la edición a dos niveles.
- Un producto pertenece a una categoría.
- Un producto puede tener cero o muchas variantes.
- El precio de una variante sin `priceOverride` se hereda del producto.
- Una foto puede ser general (`variantId = null`) o de una variante.
- Los destacados se agrupan en secciones con fecha de inicio y fin.
- No hay stock, ventas, carrito, pagos ni clientes.

### Modalidades de venta

| Valor | Etiqueta |
| --- | --- |
| `UNIT` | por unidad |
| `SKEIN` | por ovillo |
| `PER_100_GRAMS` | por cada 100 gramos |
| `PER_METER` | por metro |

El precio se guarda con `Decimal(10, 2)` en pesos argentinos.

### Precio heredado

Ejemplo del seed:

```text
Lana Merino de Prueba         precio base: $8.500 (por ovillo)
├── Rojo    priceOverride: null      → $8.500
├── Azul    priceOverride: $9.000    → $9.000
└── Beige   priceOverride: null      → $8.500
```

La aplicación calcula `variante.priceOverride ?? producto.price`. No se guarda un precio
duplicado, así los cambios del precio base se reflejan en todas las variantes sin excepción.

## Configurar Neon

1. Entrar a <https://neon.tech> y crear un proyecto, por ejemplo `merlin`.
2. Usar la base `neondb` o crear una llamada `merlin`.
3. En **Connect** copiar dos cadenas:
   - **Pooled**, con `-pooler` en el host. Es la que usa el sitio.
   - **Direct**, sin `-pooler`. Es la que usan las migraciones.
4. Completar `.env`:

```env
DATABASE_URL="postgresql://usuario:password@host-pooler.region.aws.neon.tech/neondb?sslmode=require&connect_timeout=10"
DIRECT_URL="postgresql://usuario:password@host.region.aws.neon.tech/neondb?sslmode=require"
```

`.env` está en `.gitignore`: **nunca** se sube al repositorio. `.env.example` solo tiene los
nombres de las variables, sin valores.

### Aplicar la migración y cargar el seed

La migración inicial ya está creada en `prisma/migrations`. Para aplicarla:

```powershell
npm run db:deploy
```

Para cargar los datos ficticios:

```powershell
npm run db:seed
```

Para ver las tablas y los datos:

```powershell
npm run db:studio
```

Si modificás `prisma/schema.prisma` en el futuro, creá una migración nueva con:

```powershell
npm run db:migrate -- --name nombre_del_cambio
```

> En producción nunca se usa `migrate dev`. Se usa `npm run db:deploy`.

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
| `DATABASE_URL` | Cadena pooled de Neon usada por el sitio. | Activa |
| `DIRECT_URL` | Cadena directa de Neon usada por las migraciones. | Activa |
| `SEED_DEMO` | `true` para permitir el seed ficticio en producción. | Solo excepcional |
| `SESSION_SECRET` | Secreto de las sesiones del admin. | Etapa 4 |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Cuenta inicial del administrador. | Etapa 4 |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | Subida de fotos. | Etapa 5 |

Notas:

- Si `WHATSAPP_NUMBER` está vacío, el botón flotante **no se muestra**.
- Si `INSTAGRAM_URL` está vacío, el acceso a Instagram **no se muestra**.
- Mientras `SITE_INDEXABLE=false`, todas las páginas llevan `noindex`.
- El seed ficticio está bloqueado si `NODE_ENV=production`, salvo que se indique
  `SEED_DEMO=true` de forma intencional.

## Cómo probar que funciona

### Probar el sitio de la etapa 1

1. Abrí <http://localhost:3001> y verificá el header, el banner, las categorías y los destacados.
2. Probá el menú hamburguesa en una pantalla angosta.
3. Buscá algo desde el header: debe abrir `/buscar?q=...`.
4. Entrá a `/categoria/lanas`: debe mostrar la página provisoria.
5. Visitá una URL inexistente: debe aparecer la página 404.

### Probar la base de datos

1. `npm run db:validate` debe responder que el esquema es válido.
2. `npm run db:deploy` debe aplicar la migración sin errores.
3. `npm run db:seed` debe mostrar el resumen con 8 categorías, 3 productos, 5 variantes,
   5 fotos, 2 relacionados, 2 secciones y 1 banner.
4. `npm run db:studio` debe abrir la interfaz de Prisma.
5. En Studio comprobá:
   - `Category`: 6 categorías principales y 2 subcategorías.
   - `Product`: 3 productos ficticios.
   - `ProductVariant`: “Rojo” y “Beige” con `priceOverride` vacío; “Azul” con `9000.00`.
   - `ProductImage`: 5 fotos, dos asociadas a variantes.
   - `RelatedProduct`: la lana y la aguja se relacionan en ambos sentidos.
   - `FeaturedSection`: una sección vigente y una vencida.
6. Ejecutá `npm run db:seed` otra vez: los conteos deben mantenerse, sin duplicados.

### Pruebas automáticas de la etapa 2

La migración y el seed fueron probados contra PostgreSQL real con estas comprobaciones:

- Aplicación de la migración inicial.
- Ejecución del seed dos veces sin duplicar datos.
- Precios heredados: Rojo $8.500, Beige $8.500, Azul $9.000.
- Restricción única de nombre de variante.
- Restricción de borrado de una categoría con productos.
- Borrado en cascada de producto, variantes, fotos y relacionados.
- Filtrado de secciones y banners por fecha de vigencia.
- Coherencia entre una foto de variante y su producto.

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
   - `DATABASE_URL` (pooled de Neon)
   - `DIRECT_URL` (directa de Neon)
5. Deploy. Render instala dependencias, genera el cliente de Prisma, compila Tailwind y arranca.
6. Aplicar las migraciones una vez desde la **Shell** de Render:

```bash
npm run db:deploy
```

7. En esta etapa **no** cargues el seed de demostración en producción. Los productos reales
   se cargan desde el panel en la etapa 4.

El plan gratuito de Render duerme el servicio después de 15 minutos sin visitas. La primera
carga puede tardar entre 30 y 60 segundos. Para un negocio real conviene pasar al plan pago
antes de difundir la web.

## Notas técnicas

- **Prisma 7** usa el generador `prisma-client` y el adaptador `@prisma/adapter-neon`.
- El cliente generado es TypeScript, por eso el servidor se ejecuta con `tsx`. No hay que
  escribir TypeScript en el resto del proyecto.
- **`DATABASE_URL`** usa la cadena pooled de Neon; **`DIRECT_URL`** se usa solo en el CLI.
- **Migraciones**: se versionan en `prisma/migrations`; `db:deploy` las aplica sin borrar datos.
- **Seed**: crea datos ficticios y puede ejecutarse varias veces sin duplicar registros.
- **Cloudinary**: el seed usa una imagen de demostración de Cloudinary. Las fotos reales se
  suben en la etapa 5.
- **Alpine.js** se sirve desde `src/public/js/vendor/alpine.min.js` (v3.17.6, MIT).
- **CSP**: Helmet permite Google Fonts y las imágenes de Cloudinary.
- **CSS generado**: `src/public/css/main.css` está en `.gitignore` y se crea con `npm run build`.
- **Cliente generado**: `src/generated/prisma` está en `.gitignore` y se crea con
  `npm run db:generate` o durante `npm install`/`npm run build`.
- **Contenido provisorio**: las categorías y textos de las vistas siguen en `src/data/site.js`
  hasta la etapa 3.

## Próxima etapa

Etapa 3: conectar el catálogo público a la base de datos. Las categorías, los productos,
las variantes y las fotos del seed empezarán a reemplazar el contenido provisorio de la
etapa 1. El panel administrativo sigue pendiente para la etapa 4.
