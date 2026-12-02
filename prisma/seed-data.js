/**
 * Datos de demostración de la etapa 2.
 *
 * Son productos ficticios: sirven para probar relaciones, variantes, precios
 * heredados, fotografías, relacionados y contenido programado. No son datos
 * reales del comercio.
 *
 * La función recibe un cliente de Prisma para poder usarse tanto con Neon
 * como con una base local de prueba.
 */

const daysFromNow = (days) => new Date(Date.now() + days * 24 * 60 * 60 * 1000);

const CATEGORIES = [
  {
    slug: 'lanas',
    name: 'Lanas y ovillos',
    icon: 'lanas',
    description: 'Merino, acrílico, algodón y todas las texturas para tejer.',
    sortOrder: 1,
  },
  {
    slug: 'hilos',
    name: 'Hilos',
    icon: 'hilos',
    description: 'Para costura, bordado, crochet y terminaciones.',
    sortOrder: 2,
  },
  {
    slug: 'agujas',
    name: 'Agujas y palillos',
    icon: 'agujas',
    description: 'Todos los números y materiales para cada proyecto.',
    sortOrder: 3,
  },
  {
    slug: 'botones',
    name: 'Botones',
    icon: 'botones',
    description: 'Colores, tamaños y terminaciones para tus prendas.',
    sortOrder: 4,
  },
  {
    slug: 'cintas',
    name: 'Cintas y elásticos',
    icon: 'cintas',
    description: 'Detalles y terminaciones para costura y manualidades.',
    sortOrder: 5,
  },
  {
    slug: 'accesorios',
    name: 'Accesorios',
    icon: 'accesorios',
    description: 'Herramientas y pequeños tesoros para crear.',
    sortOrder: 6,
  },
];

const SUBCATEGORIES = [
  {
    slug: 'lanas-de-invierno',
    name: 'Lanas de invierno',
    icon: 'lanas',
    description: 'Lanas abrigadas para prendas de temporada fría.',
    parentSlug: 'lanas',
    sortOrder: 1,
  },
  {
    slug: 'hilos-de-bordar',
    name: 'Hilos de bordar',
    icon: 'hilos',
    description: 'Hilos finos y brillantes para bordado.',
    parentSlug: 'hilos',
    sortOrder: 1,
  },
];

const DEMO_IMAGE = 'https://res.cloudinary.com/demo/image/upload/w_900,h_900,c_fill/sample.jpg';

export async function seedDemoData(prisma) {
  const categories = {};

  for (const data of CATEGORIES) {
    categories[data.slug] = await prisma.category.upsert({
      where: { slug: data.slug },
      update: { ...data, parentId: null },
      create: { ...data },
    });
  }

  for (const data of SUBCATEGORIES) {
    const { parentSlug, ...fields } = data;
    const parent = categories[parentSlug];

    categories[data.slug] = await prisma.category.upsert({
      where: { slug: data.slug },
      update: { ...fields, parentId: parent.id },
      create: { ...fields, parentId: parent.id },
    });
  }

  const lana = await prisma.product.upsert({
    where: { slug: 'lana-merino-de-prueba' },
    update: {
      name: 'Lana Merino de Prueba',
      description:
        'Producto ficticio para probar el catálogo: lana de merino, ideal para prendas de abrigo.',
      brand: 'Marca de Prueba',
      productType: 'Lana',
      material: 'Merino',
      sizeLabel: 'Grosor medio',
      weightGrams: 100,
      recommendedNeedle: '4 a 5 mm',
      price: '8500.00',
      saleMode: 'SKEIN',
      categoryId: categories['lanas-de-invierno'].id,
      isVisible: true,
    },
    create: {
      slug: 'lana-merino-de-prueba',
      name: 'Lana Merino de Prueba',
      description:
        'Producto ficticio para probar el catálogo: lana de merino, ideal para prendas de abrigo.',
      brand: 'Marca de Prueba',
      productType: 'Lana',
      material: 'Merino',
      sizeLabel: 'Grosor medio',
      weightGrams: 100,
      recommendedNeedle: '4 a 5 mm',
      price: '8500.00',
      saleMode: 'SKEIN',
      categoryId: categories['lanas-de-invierno'].id,
      isVisible: true,
    },
  });

  const aguja = await prisma.product.upsert({
    where: { slug: 'aguja-circular-de-prueba' },
    update: {
      name: 'Aguja Circular de Bambú de Prueba',
      description:
        'Producto ficticio para probar el catálogo: aguja circular de bambú para tejido en redondo.',
      brand: 'Marca de Prueba',
      productType: 'Aguja circular',
      material: 'Bambú',
      sizeLabel: '4 mm',
      price: '4200.00',
      saleMode: 'UNIT',
      categoryId: categories.agujas.id,
      isVisible: true,
    },
    create: {
      slug: 'aguja-circular-de-prueba',
      name: 'Aguja Circular de Bambú de Prueba',
      description:
        'Producto ficticio para probar el catálogo: aguja circular de bambú para tejido en redondo.',
      brand: 'Marca de Prueba',
      productType: 'Aguja circular',
      material: 'Bambú',
      sizeLabel: '4 mm',
      price: '4200.00',
      saleMode: 'UNIT',
      categoryId: categories.agujas.id,
      isVisible: true,
    },
  });

  const cinta = await prisma.product.upsert({
    where: { slug: 'cinta-de-raso-de-prueba' },
    update: {
      name: 'Cinta de Raso de Prueba',
      description:
        'Producto ficticio para probar el catálogo: cinta de raso para terminaciones y manualidades.',
      brand: null,
      productType: 'Cinta',
      material: 'Poliéster',
      sizeLabel: '2 cm',
      price: '950.00',
      saleMode: 'PER_METER',
      categoryId: categories.cintas.id,
      isVisible: true,
    },
    create: {
      slug: 'cinta-de-raso-de-prueba',
      name: 'Cinta de Raso de Prueba',
      description:
        'Producto ficticio para probar el catálogo: cinta de raso para terminaciones y manualidades.',
      brand: null,
      productType: 'Cinta',
      material: 'Poliéster',
      sizeLabel: '2 cm',
      price: '950.00',
      saleMode: 'PER_METER',
      categoryId: categories.cintas.id,
      isVisible: true,
    },
  });

  const lanaVariants = [
    { name: 'Rojo', code: 'ROJ-01', priceOverride: null, sortOrder: 1 },
    { name: 'Azul', code: 'AZU-01', priceOverride: '9000.00', sortOrder: 2 },
    { name: 'Beige', code: 'BEI-01', priceOverride: null, sortOrder: 3 },
  ];

  const variantIds = {};

  for (const variant of lanaVariants) {
    const saved = await prisma.productVariant.upsert({
      where: { productId_name: { productId: lana.id, name: variant.name } },
      update: {
        code: variant.code,
        priceOverride: variant.priceOverride,
        sortOrder: variant.sortOrder,
        isVisible: true,
      },
      create: {
        productId: lana.id,
        name: variant.name,
        code: variant.code,
        priceOverride: variant.priceOverride,
        sortOrder: variant.sortOrder,
        isVisible: true,
      },
    });
    variantIds[variant.name] = saved.id;
  }

  const agujaVariants = [
    { name: '4 mm', code: 'AGJ-4', priceOverride: null, sortOrder: 1 },
    { name: '5 mm', code: 'AGJ-5', priceOverride: '4500.00', sortOrder: 2 },
  ];

  for (const variant of agujaVariants) {
    const saved = await prisma.productVariant.upsert({
      where: { productId_name: { productId: aguja.id, name: variant.name } },
      update: {
        code: variant.code,
        priceOverride: variant.priceOverride,
        sortOrder: variant.sortOrder,
        isVisible: true,
      },
      create: {
        productId: aguja.id,
        name: variant.name,
        code: variant.code,
        priceOverride: variant.priceOverride,
        sortOrder: variant.sortOrder,
        isVisible: true,
      },
    });
    variantIds[`aguja-${variant.name}`] = saved.id;
  }

  // Las fotos se recrean para que el seed sea repetible.
  for (const product of [lana, aguja, cinta]) {
    await prisma.productImage.deleteMany({ where: { productId: product.id } });
  }

  await prisma.productImage.createMany({
    data: [
      {
        productId: lana.id,
        url: DEMO_IMAGE,
        cloudinaryPublicId: 'sample',
        altText: 'Foto de ejemplo de la lana Merino de prueba',
        sortOrder: 1,
      },
      {
        productId: lana.id,
        variantId: variantIds.Rojo,
        url: DEMO_IMAGE,
        cloudinaryPublicId: 'sample',
        altText: 'Foto de ejemplo de la lana Merino en color rojo',
        sortOrder: 2,
      },
      {
        productId: lana.id,
        variantId: variantIds.Azul,
        url: DEMO_IMAGE,
        cloudinaryPublicId: 'sample',
        altText: 'Foto de ejemplo de la lana Merino en color azul',
        sortOrder: 3,
      },
      {
        productId: aguja.id,
        url: DEMO_IMAGE,
        cloudinaryPublicId: 'sample',
        altText: 'Foto de ejemplo de la aguja circular de bambú',
        sortOrder: 1,
      },
      {
        productId: cinta.id,
        url: DEMO_IMAGE,
        cloudinaryPublicId: 'sample',
        altText: 'Foto de ejemplo de la cinta de raso',
        sortOrder: 1,
      },
    ],
  });

  // Relación dirigida: la lana recomienda la aguja y viceversa.
  await prisma.relatedProduct.upsert({
    where: { productId_relatedProductId: { productId: lana.id, relatedProductId: aguja.id } },
    update: { sortOrder: 1 },
    create: { productId: lana.id, relatedProductId: aguja.id, sortOrder: 1 },
  });

  await prisma.relatedProduct.upsert({
    where: { productId_relatedProductId: { productId: aguja.id, relatedProductId: lana.id } },
    update: { sortOrder: 1 },
    create: { productId: aguja.id, relatedProductId: lana.id, sortOrder: 1 },
  });

  const activeSectionTitle = 'Novedades de prueba';
  let activeSection = await prisma.featuredSection.findFirst({
    where: { title: activeSectionTitle },
  });

  const activeSectionData = {
    title: activeSectionTitle,
    description: 'Selección ficticia para probar la sección de destacados.',
    startsAt: daysFromNow(-7),
    endsAt: daysFromNow(30),
    isActive: true,
    sortOrder: 1,
  };

  activeSection = activeSection
    ? await prisma.featuredSection.update({ where: { id: activeSection.id }, data: activeSectionData })
    : await prisma.featuredSection.create({ data: activeSectionData });

  await prisma.featuredProduct.deleteMany({ where: { sectionId: activeSection.id } });
  await prisma.featuredProduct.createMany({
    data: [
      { sectionId: activeSection.id, productId: lana.id, sortOrder: 1 },
      { sectionId: activeSection.id, productId: aguja.id, sortOrder: 2 },
    ],
  });

  const expiredSectionTitle = 'Temporada vencida de prueba';
  let expiredSection = await prisma.featuredSection.findFirst({
    where: { title: expiredSectionTitle },
  });

  const expiredSectionData = {
    title: expiredSectionTitle,
    description: 'Sección ficticia que ya terminó: sirve para probar las fechas.',
    startsAt: daysFromNow(-60),
    endsAt: daysFromNow(-30),
    isActive: true,
    sortOrder: 2,
  };

  expiredSection = expiredSection
    ? await prisma.featuredSection.update({ where: { id: expiredSection.id }, data: expiredSectionData })
    : await prisma.featuredSection.create({ data: expiredSectionData });

  await prisma.featuredProduct.deleteMany({ where: { sectionId: expiredSection.id } });
  await prisma.featuredProduct.create({
    data: { sectionId: expiredSection.id, productId: cinta.id, sortOrder: 1 },
  });

  const bannerTitle = 'Bienvenida a Merlin (ejemplo)';
  const existingBanner = await prisma.homeBanner.findFirst({ where: { title: bannerTitle } });

  const bannerData = {
    title: bannerTitle,
    description: 'Banner ficticio para probar el contenido programado de la página principal.',
    imageUrl: DEMO_IMAGE,
    imageAlt: 'Imagen de ejemplo del banner principal',
    imagePublicId: 'sample',
    ctaLabel: 'Ver categorías',
    ctaUrl: '/#categorias',
    startsAt: daysFromNow(-7),
    endsAt: daysFromNow(30),
    isActive: true,
    sortOrder: 1,
  };

  if (existingBanner) {
    await prisma.homeBanner.update({ where: { id: existingBanner.id }, data: bannerData });
  } else {
    await prisma.homeBanner.create({ data: bannerData });
  }

  return {
    categories: CATEGORIES.length + SUBCATEGORIES.length,
    products: 3,
    variants: lanaVariants.length + agujaVariants.length,
    images: 5,
    relatedProducts: 2,
    featuredSections: 2,
    banners: 1,
  };
}
