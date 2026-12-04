/**
 * Navegación del panel administrativo.
 *
 * Una sola definición alimenta el menú lateral, los accesos rápidos del
 * dashboard y las páginas "Próximamente". Productos y Categorías ya tienen
 * CRUD; las secciones de portada se habilitan en los próximos pasos.
 */

export const adminGroups = ['General', 'Catálogo', 'Portada'];

export const adminNavigation = [
  {
    key: 'dashboard',
    label: 'Panel',
    href: '/admin',
    path: '/',
    icon: 'dashboard',
    group: 'General',
    description: 'Resumen del catálogo y de la portada.',
    upcoming: false,
  },
  {
    key: 'productos',
    label: 'Productos',
    href: '/admin/productos',
    path: '/productos',
    icon: 'box',
    group: 'Catálogo',
    description: 'Creá, editá y organizá los productos que se muestran en el sitio.',
    upcoming: false,
    capabilities: [
      'Crear productos con su precio, modalidad de venta y categoría.',
      'Editar descripciones, marcas, materiales y medidas.',
      'Buscar, filtrar y paginar el catálogo completo.',
      'Ocultar un producto sin borrarlo del catálogo.',
    ],
  },
  {
    key: 'categorias',
    label: 'Categorías',
    href: '/admin/categorias',
    path: '/categorias',
    icon: 'tag',
    group: 'Catálogo',
    description: 'Armá la estructura de categorías y subcategorías del catálogo.',
    upcoming: false,
    capabilities: [
      'Crear categorías principales y subcategorías.',
      'Elegir el ícono o la imagen de cada categoría.',
      'Definir el orden en que aparecen en el sitio.',
      'Ocultar una categoría sin eliminar sus productos.',
    ],
  },
  {
    key: 'banner',
    label: 'Banner',
    href: '/admin/banner',
    path: '/banner',
    icon: 'image',
    group: 'Portada',
    description: 'Administrá el banner principal de la página de inicio.',
    upcoming: true,
    capabilities: [
      'Editar el título, la descripción y la imagen del banner.',
      'Configurar el botón y su enlace.',
      'Programar la fecha de inicio y de fin.',
      'Activar o desactivar su publicación.',
    ],
  },
  {
    key: 'destacados',
    label: 'Contenido destacado',
    href: '/admin/destacados',
    path: '/destacados',
    icon: 'sparkles',
    group: 'Portada',
    description: 'Elegí qué productos se destacan en la página de inicio.',
    upcoming: true,
    capabilities: [
      'Crear secciones destacadas con título y descripción.',
      'Elegir y ordenar los productos de cada sección.',
      'Programar la vigencia por temporada.',
      'Activar o desactivar una sección completa.',
    ],
  },
];

/** Accesos rápidos del dashboard: todas las secciones que todavía no tienen CRUD. */
export const adminQuickLinks = adminNavigation.filter((item) => item.upcoming);

/** Busca una sección por su clave, o devuelve null si no existe. */
export function getAdminSection(key) {
  return adminNavigation.find((item) => item.key === key) ?? null;
}
