# Merlin Mercería & Lanera — Catálogo digital

Sitio web del catálogo digital de Merlin, mercería y lanera de Castelar, Buenos Aires.

> **Estado:** etapa 4 de 8 — panel administrativo (paso 3 de 8).
> El dashboard ya está disponible con datos reales de Neon, menú lateral responsive y
> accesos rápidos a las secciones que se habilitan en los próximos pasos.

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

### Etapa 3

- Categorías del menú, el inicio y el footer leídas de PostgreSQL.
- Página de categoría con sus productos, subcategorías y migas de pan.
- Página de detalle de producto con galería, atributos, variantes y relacionados.
- Buscador que consulta nombre, descripción, marca, material, medida y variantes.
- Secciones destacadas y banner principal con vigencia por fecha.
- Reglas de visibilidad: lo oculto no aparece en el sitio ni por URL directa.
- Precios en pesos argentinos con variantes que heredan el precio base.
- Estados vacíos para categorías sin productos y búsquedas sin resultados.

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
| Sesiones | `express-session` + store de Prisma |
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

> Desde la etapa 3 el sitio **necesita la base de datos para arrancar**. Si `DATABASE_URL` falta
> o Neon no responde, las páginas muestran el error 500 en lugar de un catálogo vacío.

`npm run dev` levanta dos procesos en paralelo:

1. El servidor con recarga automática (`tsx watch`).
2. Tailwind en modo observación, que regenera el CSS al guardar una vista.

Si el CSS no aparece, asegurate de que `npm run dev` esté corriendo o ejecutá `npm run build`.

### Abrir desde el celular en la red local

El servidor escucha en todas las interfaces locales porque `app.listen(env.port)` no fija un
host. Para entrar desde un celular conectado a la misma red Wi-Fi:

1. En la PC, averiguá la IPv4 con `ipconfig` o:

   ```powershell
   Get-NetIPConfiguration |
     Where-Object { $_.IPv4Address -and $_.NetAdapter.Status -eq 'Up' } |
     Select-Object InterfaceAlias, @{n='IPv4';e={$_.IPv4Address.IPAddress}}
   ```

2. Desde el celular abrí `http://TU_IP_LOCAL:3001`, por ejemplo
   `http://192.168.1.46:3001`.
3. No uses `localhost` en el celular: `localhost` siempre apunta al propio teléfono.

Si el celular no puede conectarse, probablemente Windows Firewall esté bloqueando el puerto.
Permití Node.js solo en la red privada, o creá una regla limitada a la subred local desde una
terminal **como administrador**:

```powershell
New-NetFirewallRule -DisplayName "Merlin catálogo local (3001)" `
  -Direction Inbound -Protocol TCP -LocalPort 3001 `
  -Action Allow -Profile Any -RemoteAddress LocalSubnet
```

Esa regla no abre el puerto a Internet: solo acepta equipos de la misma subred. Para quitarla:

```powershell
Remove-NetFirewallRule -DisplayName "Merlin catálogo local (3001)"
```

No hace falta abrir puertos en el router ni usar la IP pública.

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
| `npm run admin:create` | Crea la única cuenta administradora (interactivo). |
| `npm run admin:password` | Cambia la contraseña del administrador y cierra sus sesiones. |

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
│  ├─ app.js                    # Configura Express, seguridad, navegación y rutas
│  ├─ config/env.js             # Lee y valida las variables de entorno
│  ├─ lib/
│  │  ├─ prisma.js              # Cliente único de Prisma + Neon
│  │  └─ format.js              # Precios, modalidades y rangos
│  ├─ data/
│  │  ├─ admin/                 # Navegación y conteos del panel
│  │  ├─ catalog.js             # Consultas públicas y reglas de visibilidad
│  │  ├─ site.js                # Datos institucionales del sitio
│  │  └─ icons.js               # Íconos SVG del sitio
│  ├─ routes/
│  │  ├─ admin/                 # Login, dashboard y secciones del panel
│  │  └─ public.js              # Rutas públicas (inicio, categoría, producto, buscar)
│  ├─ public/
│  │  ├─ favicon.ico            # Ícono multi-tamaño para la pestaña
│  │  ├─ css/                   # CSS generado por Tailwind (no se versiona)
│  │  ├─ img/                   # Logo, favicons PNG e ilustración
│  │  └─ js/vendor/             # Alpine.js servido localmente
│  ├─ generated/prisma/         # Cliente generado (no se versiona)
│  └─ views/
│     ├─ layouts/               # main, admin y admin-auth
│     ├─ partials/              # Header, footer, admin, tarjetas, buscador, íconos...
│     └─ pages/                 # Páginas públicas, del panel, 404 y error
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
- **`src/lib`**: clientes compartidos y funciones de formato.
- **`src/data`**: consultas del catálogo, datos institucionales e íconos. Las categorías y
  los productos ya no se guardan acá: viven en PostgreSQL.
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

## Catálogo público (etapa 3)

### Rutas

| Ruta | Qué muestra |
| --- | --- |
| `/` | Banner vigente, categorías principales y secciones destacadas. |
| `/categoria/:slug` | Categoría o subcategoría con sus productos visibles. |
| `/producto/:slug` | Detalle del producto, variantes, fotos y relacionados. |
| `/buscar?q=...` | Resultados de búsqueda en productos visibles. |

### Capas

- `src/data/catalog.js` concentra todas las consultas a Prisma y las reglas de visibilidad.
- `src/lib/format.js` convierte precios y modalidades de venta a texto.
- Las rutas de `src/routes/public.js` solo piden datos y renderizan vistas.
- Las vistas nunca hablan con Prisma directamente.
- `src/app.js` carga las categorías del menú y el footer en un middleware, y deja las funciones
  de formato disponibles en todas las plantillas.

### Reglas de visibilidad

| Caso | Comportamiento |
| --- | --- |
| Categoría oculta | No aparece en menú, inicio ni footer. Su URL devuelve 404. |
| Subcategoría con padre oculto | Se considera oculta, aunque ella esté visible. |
| Producto oculto | No aparece en categorías, búsqueda, destacados ni relacionados. Su URL devuelve 404. |
| Producto en categoría oculta | No se muestra, aunque el producto esté visible. |
| Variante oculta | No se lista, no se usa para el precio y su foto tampoco se muestra. |
| Relacionado oculto | No se muestra. |
| Sección destacada | Requiere `isActive = true` y estar dentro de `startsAt`/`endsAt`. |
| Banner | Requiere `isActive = true` y estar dentro de `startsAt`/`endsAt`. |
| URL directa a contenido oculto | Devuelve la página 404 existente. |

`ProductImage` no tiene un campo `isVisible` propio. Por eso se muestran las fotos generales
(`variantId = null`) y las fotos de variantes visibles. No hizo falta cambiar el esquema.

### Categorías y productos

- Una categoría principal muestra también los productos de sus subcategorías visibles.
- Una subcategoría muestra solo sus propios productos.
- Las categorías están pensadas para dos niveles, aunque el esquema permita más.
- Si una categoría no tiene productos, se muestra un estado vacío con acceso a WhatsApp si está configurado.

### Precios

- En las tarjetas se muestra el precio exacto si todas las variantes visibles valen lo mismo.
- Si hay precios distintos, se muestra **“Desde $ 8.500”**.
- En la página de producto se listan todas las variantes visibles con su precio exacto.
- La modalidad se muestra siempre: por unidad, por ovillo, por 100 g o por metro.

### Banner y destacados

- Si hay un banner vigente, reemplaza el título, el texto, la imagen y el botón del hero.
- Si no hay banner, se usa el hero institucional de la etapa 1.
- Cada sección destacada vigente se renderiza con sus productos visibles.
- Una sección sin productos visibles no se renderiza.
- La sección vencida del seed no aparece.

### Buscador

Busca en nombre, descripción, marca, tipo, material, medida y nombre o código de variante.
No distingue mayúsculas de minúsculas.

- Mínimo 2 caracteres y máximo 80.
- Tope de 60 resultados, sin paginación por ahora.
- **Limitación conocida:** PostgreSQL no ignora tildes sin la extensión `unaccent`.
  Buscar `algodon` no encuentra `algodón`. Agregarla requeriría una migración futura.

## Panel administrativo (etapa 4)

El panel es privado y tiene una sola cuenta administradora. No hay login ni registro de
clientes. Ya funcionan la autenticación, las sesiones, la protección de las rutas privadas y
el dashboard principal. La administración del catálogo se agrega en los próximos pasos.

### Tabla de sesiones

La migración `20261202120000_add_session_model` agrega la tabla `Session`, que usa
`express-session` con el store de Prisma:

- `id`: identificador interno del registro.
- `sid`: identificador de la sesión que viaja en la cookie `HttpOnly`.
- `data`: estado de la sesión serializado.
- `expiresAt`: vencimiento, con índice para limpiar sesiones vencidas.

Es una migración aditiva: solo crea la tabla y sus índices, sin tocar los datos existentes.
Las sesiones sobreviven reinicios del servidor y no se usa `MemoryStore`.

### Rutas del panel

| Ruta | Método | Para qué |
| --- | --- | --- |
| `/admin/login` | GET | Muestra el formulario de ingreso. |
| `/admin/login` | POST | Valida email, contraseña y CSRF; crea la sesión. |
| `/admin/logout` | POST | Destruye la sesión y limpia la cookie. |
| `/admin` | GET | Dashboard con el resumen del catálogo. |
| `/admin/productos` | GET | Sección futura de productos. |
| `/admin/categorias` | GET | Sección futura de categorías. |
| `/admin/banner` | GET | Sección futura del banner de portada. |
| `/admin/destacados` | GET | Sección futura de contenido destacado. |

Las cuatro secciones de catálogo y portada todavía no tienen CRUD: muestran una página
“Próximamente” con lo que se va a poder hacer en los próximos pasos. No aceptan escrituras.

### Dashboard y navegación

- **Layout propio:** `layouts/admin.ejs`, separado del sitio público y del layout de login.
- **Sidebar:** agrupado en General, Catálogo y Portada. En escritorio queda fijo; en celular
  se abre como drawer con overlay.
- **Cierre del menú móvil:** al tocar un enlace, tocar el overlay o presionar `Escape`. No se
  bloquea el scroll del cuerpo y el propio menú tiene scroll si la pantalla es baja.
- **Topbar:** página actual, identidad del administrador y botón para cerrar sesión con CSRF.
- **Tarjetas:** productos visibles (con el total como dato secundario), categorías, variantes
  y secciones destacadas. Los conteos se consultan a Neon en cada visita y respetan las
  mismas reglas de visibilidad y vigencia que el sitio público.
- **Estado vacío:** si no hay productos ni categorías, el dashboard muestra un mensaje claro
  con un acceso a la sección futura de productos.
- **Diseño:** paleta malva, violeta, lila y blanca; tipografías Fraunces e Inter; tarjetas
  redondeadas y foco visible para navegación con teclado.

### Seguridad aplicada

- **Contraseñas:** se comparan contra el hash `scrypt` guardado en Neon. Nunca se
  registran ni se devuelven al navegador.
- **Sin enumeración de cuentas:** un email inexistente y una contraseña incorrecta
  devuelven el mismo mensaje. Si el email no existe, igual se ejecuta una verificación
  contra un hash ficticio para equiparar el tiempo de respuesta.
- **Sesión:** `express-session` + `@quixo3/prisma-session-store`, con `HttpOnly`,
  `SameSite=Lax`, `Path=/admin`, `Secure` en producción y 8 horas de vigencia renovable.
  El sid se regenera al iniciar sesión para evitar fijación de sesión.
- **CSRF:** token aleatorio por sesión, incluido como `_csrf` en cada formulario POST y
  comparado en tiempo constante. Un token ausente o inválido devuelve `403`. Desde el
  Paso 4, la validación se aplica a **todas** las escrituras privadas, no solo a login y
  logout; si hay sesión iniciada, el error se muestra dentro del layout del panel.
- **Fuerza bruta:** máximo de 10 intentos fallidos por IP cada 15 minutos en
  `/admin/login`. Un login correcto no consume intentos.
- **Revocación:** en cada request privada se verifica que el administrador siga existiendo
  y activo. Si se desactiva o se borra, la sesión se destruye.
- **Privacidad:** todo `/admin` responde con `Cache-Control: no-store` y
  `X-Robots-Tag: noindex, nofollow`.
- **Render:** `trust proxy` está activo y `express-session` confía en el proxy para que la
  cookie `Secure` funcione detrás de HTTPS.

### Base del CRUD (paso 4)

La infraestructura compartida por las pantallas de categorías y productos ya está lista:

- **Slugs:** `src/lib/slug.js` quita tildes y símbolos, limita el largo y resuelve
  colisiones con sufijos (`-2`, `-3`, ...). También detecta el error `P2002` de Prisma
  para reintentar si dos altas usan el mismo slug a la vez.
- **Validaciones:** `src/data/admin/validation.js` lee textos, IDs, enteros, precios en
  formato argentino, modalidades de venta, checkboxes y URLs de Cloudinary. Devuelve
  `{ value, error }` y agrupa los mensajes por campo.
- **Mensajes flash:** `src/lib/flash.js` guarda hasta ocho mensajes por sesión y los
  consume una sola vez en la siguiente petición. El layout administrativo ya muestra
  éxito, error, advertencia e información, con cierre manual.
- **Formularios:** hay estilos compartidos para campos, ayudas, errores, tablas, badges,
  botones de peligro y acciones, reutilizando la paleta del dashboard.
- **CSRF:** toda escritura privada pasa por `validateCsrf`; las eliminaciones seguirán
  usando confirmación por GET y borrado exclusivamente por POST.

Las pantallas de categorías y productos se agregan en los subpasos siguientes.

### Crear el administrador

Con la base migrada, ejecutá:

```powershell
npm run admin:create
```

El comando pide nombre, email y contraseña (la contraseña no se muestra al escribirla).
Reglas:

- Solo permite una cuenta: si ya existe, se niega a crear otra.
- La contraseña debe tener al menos 12 caracteres e incluir letras y números.
- Se guarda como hash `scrypt` con sal aleatoria, nunca en texto plano.
- No hay usuario ni contraseña por defecto, y el seed no crea administradores.

En Render, ejecutá el mismo comando desde la **Shell** del servicio después de aplicar las
migraciones. No cargues credenciales en variables de entorno.

### Cambiar la contraseña

```powershell
npm run admin:password
```

Pide la contraseña nueva dos veces, la guarda como hash y borra todas las sesiones
abiertas del panel. Es la vía prevista si se olvida la contraseña; no se puede recuperar
desde la base.

### Probar el login en local

1. Aplicar las migraciones (`npm run db:deploy`) y crear el administrador
   (`npm run admin:create`).
2. Arrancar el sitio con `npm run dev`.
3. Abrir `http://localhost:3001/admin`: debe redirigir a `/admin/login`.
4. Ingresar una contraseña incorrecta: el mensaje es genérico y no revela si el email
   existe.
5. Ingresar las credenciales correctas: se abre el dashboard en `/admin`.
6. En DevTools → Application → Cookies, comprobar `merlin.sid` con `HttpOnly`, `SameSite=Lax`
   y `Path=/admin`.
7. Cerrar sesión: vuelve al login y `/admin` redirige otra vez.
8. Reiniciar el servidor sin cerrar sesión: la sesión sigue activa porque vive en Neon.
9. Borrar el campo `_csrf` del formulario o cambiarlo: el POST responde `403`.
10. Fallar el login 10 veces: la siguiente respuesta es `429`. El contador se reinicia al
    reiniciar el servidor.

### Probar el dashboard

Con el administrador creado y la sesión iniciada:

1. Verificá que las cuatro tarjetas muestren los conteos reales de Neon.
2. Compará “Productos visibles” con el catálogo público: debe respetar categorías y
   productos ocultos.
3. Abrí Productos, Categorías, Banner y Contenido destacado desde el sidebar o desde los
   accesos rápidos. Cada una debe mostrar “Próximamente” y mantener el ítem activo.
4. En una pantalla angosta, abrí el menú con la hamburguesa y comprobá que:
   - se cierra al tocar un enlace;
   - se cierra al tocar el fondo oscuro o presionar `Escape`;
   - el menú se puede desplazar si no entra completo;
   - la página vuelve a desplazarse normalmente después de cerrarlo.
5. Visitá `/admin/no-existe`: el 404 debe mostrarse dentro del panel, con el sidebar visible.
6. Cerrá sesión desde el topbar y confirmá que `/admin` vuelve a redirigir al login.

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
| `SESSION_SECRET` | Firma la cookie de sesión del admin. Mínimo 32 caracteres. | Obligatoria en producción |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | Subida directa firmada de fotos. | Opcional |

Notas:

- Si `WHATSAPP_NUMBER` está vacío, el botón flotante **no se muestra**.
- Si `INSTAGRAM_URL` está vacío, el acceso a Instagram **no se muestra**.
- Mientras `SITE_INDEXABLE=false`, todas las páginas llevan `noindex`.
- El seed ficticio está bloqueado si `NODE_ENV=production`, salvo que se indique
  `SEED_DEMO=true` de forma intencional.
- Generá `SESSION_SECRET` con
  `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
  En desarrollo, si falta, se usa un valor provisorio y se muestra una advertencia.
- **Cloudinary es opcional**: si falta alguna de las tres variables, el catálogo y el
  panel siguen funcionando pero la carga de fotos queda deshabilitada.
- La subida es directa y firmada por el servidor. La firma fija la carpeta
  `merlin/productos/<id>` y los formatos `jpg`, `png`, `webp` y `avif`. El navegador
  no puede cambiar esos valores sin invalidar la firma.
- El límite de 8 MB se valida en el navegador para dar feedback y se vuelve a validar en
  el servidor con el tamaño real que informa Cloudinary antes de guardar la foto. Cloudinary
  no impone un límite de bytes por subida firmada.
- `CLOUDINARY_API_SECRET` se usa solo en el servidor para firmar y borrar assets; nunca
  se envía al navegador, no se renderiza en HTML ni se escribe en los logs.
- El administrador se crea por consola con `npm run admin:create`; no se cargan
  credenciales en variables de entorno.

## Cómo probar que funciona

### Probar el catálogo de la etapa 3

Con el seed cargado y el servidor corriendo:

| URL | Resultado esperado |
| --- | --- |
| `/` | Banner, 6 categorías y la sección “Novedades de prueba”. |
| `/categoria/lanas` | La lana de la subcategoría y el chip “Lanas de invierno”. |
| `/categoria/lanas-de-invierno` | La lana, con migas de pan hasta “Lanas y ovillos”. |
| `/categoria/botones` | Estado vacío (con WhatsApp si está configurado). |
| `/producto/lana-merino-de-prueba` | Variantes Rojo, Azul y Beige con $8.500 y $9.000. |
| `/producto/aguja-circular-de-prueba` | Variantes de 4 mm y 5 mm. |
| `/producto/cinta-de-raso-de-prueba` | Precio por metro. |
| `/buscar?q=lana` | Encuentra la lana. |
| `/buscar?q=AGUJA` | Encuentra la aguja sin distinguir mayúsculas. |
| `/buscar?q=rojo` | Encuentra la lana por el nombre de su variante. |
| `/buscar?q=zzzz` | Estado sin resultados. |
| `/producto/no-existe` | Página 404. |
| `/categoria/no-existe` | Página 404. |

Para probar la visibilidad sin tocar el seed de forma permanente:

1. Ocultá un producto (`isVisible = false`) y verificá que desaparece del inicio, su categoría
   y la búsqueda, y que su URL devuelve 404. Restauralo.
2. Ocultá una categoría principal: desaparece del menú y sus productos dejan de mostrarse.
3. Ocultá una subcategoría: su URL da 404 y sus productos no aparecen en la categoría padre.
4. Ocultá una variante: no se lista, su foto no aparece y su precio no se usa.
5. Desactivá el banner: el inicio usa el hero de respaldo.
6. Verificá que “Temporada vencida de prueba” nunca se renderiza.

### Probar el sitio en general

1. Probá el menú hamburguesa en una pantalla angosta.
2. Buscá algo desde el header: debe abrir `/buscar?q=...`.
3. Revisá que el botón de WhatsApp aparezca solo si `WHATSAPP_NUMBER` está configurado.
4. Visitá una URL inexistente: debe aparecer la página 404.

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

### Pruebas automáticas del panel (paso 3)

Se probó con el servidor real y un administrador temporal, eliminado al finalizar:

- Login correcto y redirección al dashboard.
- Nombre y email del administrador visibles en el panel.
- Sidebar con Panel, Productos, Categorías, Banner y Contenido destacado.
- Cuatro tarjetas comparadas contra conteos reales de Neon.
- Secciones “Próximamente” con su ítem de navegación activo.
- 404 dentro del layout administrativo.
- Estado vacío renderizado con conteos en cero, sin escribir en la base.
- Cierre de sesión y revocación de la cookie.
- Cabeceras `no-store` y `noindex` conservadas.
- Menú móvil con cierre por enlace, overlay y `Escape`, scroll propio y sin bloquear el cuerpo.
- Base final: 0 administradores, 0 sesiones y los datos del catálogo intactos.

### Pruebas automáticas de la etapa 3

Se verificó contra Neon y con el servidor real:

- Las 6 categorías principales y sus 2 subcategorías se cargan desde la base.
- La categoría padre incluye los productos de sus subcategorías.
- Los precios heredados coinciden con el seed.
- Búsquedas `lana`, `AGUJA`, `rojo` y `zzzz` con los resultados esperados.
- La sección vigente aparece y la vencida no.
- El banner vigente reemplaza el hero y el respaldo funciona al desactivarlo.
- Producto, categoría, subcategoría, variante y banner ocultos se comportan según la tabla.
- Las URLs de contenido oculto devuelven 404.
- Todas las páginas tienen un solo `h1`, imágenes con `alt` y ningún desborde horizontal
  entre 320 px y 1440 px.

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
   - `SESSION_SECRET` (32 caracteres o más, generado en local; nunca en el repositorio)
5. Deploy. Render instala dependencias, genera el cliente de Prisma, compila Tailwind y arranca.
6. Aplicar las migraciones una vez desde la **Shell** de Render:

```bash
npm run db:deploy
```

7. Crear la cuenta administradora desde la misma **Shell**:

```bash
npm run admin:create
```

8. El panel queda disponible en `https://tu-sitio.onrender.com/admin`. En esta etapa **no**
   cargues el seed de demostración en producción. Las categorías y los productos reales se
   cargan desde el panel en los pasos siguientes.

Las sesiones se guardan en la tabla `Session` de Neon, así que no hace falta contratar otro
servicio. Si Render duerme el servicio, las sesiones siguen vigentes hasta su vencimiento
(8 horas) y la cookie `Secure` funciona gracias a la configuración del proxy.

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
  suben en la etapa 5 con una firma generada en el servidor.
- **Alpine.js** se sirve desde `src/public/js/vendor/alpine.min.js` (v3.17.6, MIT).
- **CSP**: Helmet permite Google Fonts, las imágenes de Cloudinary y las subidas firmadas a
  `https://api.cloudinary.com` desde `connect-src`.
- **CSS generado**: `src/public/css/main.css` está en `.gitignore` y se crea con `npm run build`.
- **Cliente generado**: `src/generated/prisma` está en `.gitignore` y se crea con
  `npm run db:generate` o durante `npm install`/`npm run build`.
- **Base obligatoria**: desde la etapa 3 el sitio consulta Neon en cada página. No hay caché
  todavía; con el plan gratuito y pocas visitas alcanza.
- **Contenido**: las categorías y los productos vienen de PostgreSQL. `src/data/site.js` solo
  guarda datos institucionales (nombre, ubicación y descripción).

## Próxima etapa

El Paso 4 agrega la administración de categorías y productos. Después se suman variantes,
fotos, destacados y banner.
