/**
 * Contenido institucional provisorio del sitio.
 * Cuando exista la base de datos, las categorías y los textos van a venir del panel.
 */
export const site = {
  name: 'Merlin',
  fullName: 'Merlin Mercería & Lanera',
  tagline: 'Mercería y lanera en Castelar',
  description:
    'Catálogo digital de lanas, hilos, agujas, botones y artículos de mercería en Castelar, Buenos Aires.',
  location: 'Castelar, Buenos Aires',
};

export const categories = [
  {
    slug: 'lanas',
    name: 'Lanas y ovillos',
    shortName: 'Lanas',
    description: 'Merino, acrílico, algodón y todas las texturas para tejer.',
    icon: 'lanas',
  },
  {
    slug: 'hilos',
    name: 'Hilos',
    shortName: 'Hilos',
    description: 'Para costura, bordado, crochet y terminaciones.',
    icon: 'hilos',
  },
  {
    slug: 'agujas',
    name: 'Agujas y palillos',
    shortName: 'Agujas',
    description: 'Todos los números y materiales para cada proyecto.',
    icon: 'agujas',
  },
  {
    slug: 'botones',
    name: 'Botones',
    shortName: 'Botones',
    description: 'Colores, tamaños y terminaciones para tus prendas.',
    icon: 'botones',
  },
  {
    slug: 'cintas',
    name: 'Cintas y elásticos',
    shortName: 'Cintas',
    description: 'Detalles y terminaciones para costura y manualidades.',
    icon: 'cintas',
  },
  {
    slug: 'accesorios',
    name: 'Accesorios',
    shortName: 'Accesorios',
    description: 'Herramientas y pequeños tesoros para crear.',
    icon: 'accesorios',
  },
];
