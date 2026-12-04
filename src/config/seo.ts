import type { Metadata } from 'next';

const DEFAULT_SITE_URL = 'https://rawflower.id';

function resolveSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() ||
    process.env.VERCEL_URL?.trim();
  if (!raw) return DEFAULT_SITE_URL;
  const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    return new URL(normalized).origin;
  } catch {
    return DEFAULT_SITE_URL;
  }
}

export const SITE_CONFIG = {
  name: 'RawFlower',
  legalName: 'RawFlower Atelier',
  tagline: 'Handcrafted Floral Bouquets & Custom Bouquet Studio',
  description:
    'RawFlower menghadirkan buket bunga artisan, rangkaian custom bouquet interaktif, paket bunga wisuda & perayaan, serta inspirasi floral modern dengan pengiriman cepat.',
  url: resolveSiteUrl(),
  locale: 'id_ID',
  language: 'id',
  defaultOgImage: '/og-image.webp',
  logo: '/logo.webp',
  email: 'rawflower.id@gmail.com',
  phone: '+62-812-0000-0000',
  address: {
    streetAddress: 'Jl. Kemang Raya No. 12',
    addressLocality: 'Jakarta Selatan',
    addressRegion: 'DKI Jakarta',
    postalCode: '12730',
    addressCountry: 'ID',
  },
  socialLinks: [
    'https://www.instagram.com/rawflower.id',
    'https://www.tiktok.com/@rawflower.id',
  ],
  keywords: [
    'RawFlower',
    'RawFlower Jakarta',
    'toko bunga online',
    'toko bunga jakarta selatan',
    'buket bunga artisan',
    'custom bouquet',
    'custom bouquet jakarta',
    'hand bouquet jakarta',
    'pesan buket bunga online',
    'same day delivery bunga jakarta',
    'bunga wisuda',
    'buket ulang tahun',
    'kado bunga anniversary',
    'florist indonesia',
    'kado bunga',
  ],
} as const;

interface PageMetadataOptions {
  title: string;
  description?: string;
  path?: string;
  image?: string;
  imageAlt?: string;
  keywords?: string[];
  type?: 'website' | 'article';
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
  noIndex?: boolean;
}

export function getAbsoluteUrl(path = '/'): string {
  const base = SITE_CONFIG.url.replace(/\/+$/, '');
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${base}${normalized}`;
}

export function buildMetadata({
  title,
  description = SITE_CONFIG.description,
  path = '/',
  image = SITE_CONFIG.defaultOgImage,
  imageAlt = `${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`,
  keywords = [],
  type = 'website',
  publishedTime,
  modifiedTime,
  authors,
  noIndex = false,
}: PageMetadataOptions): Metadata {
  const canonicalUrl = getAbsoluteUrl(path);
  const ogImageUrl = image.startsWith('http') ? image : getAbsoluteUrl(image);
  const mergedKeywords = Array.from(new Set([...SITE_CONFIG.keywords, ...keywords]));

  return {
    title,
    description,
    keywords: mergedKeywords,
    alternates: {
      canonical: canonicalUrl,
    },
    robots: noIndex
      ? {
          index: false,
          follow: false,
          nocache: true,
          googleBot: {
            index: false,
            follow: false,
          },
        }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-image-preview': 'large',
            'max-snippet': -1,
            'max-video-preview': -1,
          },
        },
    openGraph: {
      type,
      locale: SITE_CONFIG.locale,
      url: canonicalUrl,
      siteName: SITE_CONFIG.name,
      title,
      description,
      ...(publishedTime ? { publishedTime } : {}),
      ...(modifiedTime ? { modifiedTime } : {}),
      ...(authors?.length ? { authors } : {}),
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: imageAlt,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImageUrl],
    },
  };
}

export function buildOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_CONFIG.name,
    legalName: SITE_CONFIG.legalName,
    url: SITE_CONFIG.url,
    logo: getAbsoluteUrl(SITE_CONFIG.logo),
    email: SITE_CONFIG.email,
    sameAs: SITE_CONFIG.socialLinks,
  };
}

export function buildLocalBusinessSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Florist',
    name: SITE_CONFIG.name,
    image: getAbsoluteUrl(SITE_CONFIG.defaultOgImage),
    '@id': `${SITE_CONFIG.url}/#florist`,
    url: SITE_CONFIG.url,
    telephone: SITE_CONFIG.phone,
    email: SITE_CONFIG.email,
    priceRange: 'Rp150.000 - Rp2.500.000',
    address: {
      '@type': 'PostalAddress',
      ...SITE_CONFIG.address,
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: [
          'Monday',
          'Tuesday',
          'Wednesday',
          'Thursday',
          'Friday',
          'Saturday',
          'Sunday',
        ],
        opens: '09:00',
        closes: '20:00',
      },
    ],
    sameAs: SITE_CONFIG.socialLinks,
  };
}

export function buildWebsiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_CONFIG.name,
    url: SITE_CONFIG.url,
    inLanguage: SITE_CONFIG.language,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${SITE_CONFIG.url}/shop?search={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}

interface BreadcrumbItem {
  name: string;
  path: string;
}

export function buildBreadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: getAbsoluteUrl(item.path),
    })),
  };
}

interface ProductSchemaInput {
  id: string;
  name: string;
  description: string;
  price: number;
  images: string[];
  inStock: boolean;
}

export function buildProductSchema(product: ProductSchemaInput) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    image: product.images.length
      ? product.images.map((img) =>
          img.startsWith('http') ? img : getAbsoluteUrl(img)
        )
      : [getAbsoluteUrl(SITE_CONFIG.defaultOgImage)],
    sku: product.id,
    brand: {
      '@type': 'Brand',
      name: SITE_CONFIG.name,
    },
    offers: {
      '@type': 'Offer',
      url: getAbsoluteUrl(`/shop/${product.id}`),
      priceCurrency: 'IDR',
      price: product.price,
      availability: product.inStock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
    },
  };
}

interface ArticleSchemaInput {
  slug: string;
  title: string;
  excerpt: string;
  imageUrl?: string;
  author: string;
  publishedAt: string;
  updatedAt: string;
}

export function buildArticleSchema(article: ArticleSchemaInput) {
  const image = article.imageUrl
    ? article.imageUrl.startsWith('http')
      ? article.imageUrl
      : getAbsoluteUrl(article.imageUrl)
    : getAbsoluteUrl(SITE_CONFIG.defaultOgImage);

  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: article.title,
    description: article.excerpt,
    image: [image],
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    author: {
      '@type': 'Person',
      name: article.author,
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_CONFIG.name,
      logo: {
        '@type': 'ImageObject',
        url: getAbsoluteUrl(SITE_CONFIG.logo),
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': getAbsoluteUrl(`/blog/${article.slug}`),
    },
  };
}

export function buildCustomBouquetServiceSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    serviceType: 'Custom Flower Bouquet Design',
    provider: {
      '@type': 'Florist',
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.url,
    },
    areaServed: {
      '@type': 'Country',
      name: 'Indonesia',
    },
    description:
      'Layanan desain buket bunga custom interaktif dengan pilihan wrapping paper, bunga segar, pita, dan aksesori tambahan.',
    url: getAbsoluteUrl('/custom-bouquet'),
  };
}

interface LandingProductItem {
  id: string;
  name: string;
  description: string;
  price: number;
  images: string[];
  stock: number;
}

export function buildLandingItemListSchema(products: LandingProductItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Koleksi Buket Bunga Populer RawFlower',
    itemListOrder: 'https://schema.org/ItemListOrderAscending',
    numberOfItems: products.length,
    itemListElement: products.map((product, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      url: getAbsoluteUrl(`/shop/${product.id}`),
      item: {
        '@type': 'Product',
        name: product.name,
        description: product.description,
        image: product.images[0]
          ? product.images[0].startsWith('http')
            ? product.images[0]
            : getAbsoluteUrl(product.images[0])
          : getAbsoluteUrl(SITE_CONFIG.defaultOgImage),
        offers: {
          '@type': 'Offer',
          priceCurrency: 'IDR',
          price: product.price,
          availability:
            product.stock > 0
              ? 'https://schema.org/InStock'
              : 'https://schema.org/OutOfStock',
        },
      },
    })),
  };
}

interface LandingCategoryItem {
  id: string;
  name: string;
  description?: string;
}

export function buildOfferCatalogSchema(categories: LandingCategoryItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'OfferCatalog',
    name: 'Katalog Kategori Buket RawFlower',
    url: getAbsoluteUrl('/shop'),
    itemListElement: categories.map((cat) => ({
      '@type': 'OfferCatalog',
      name: cat.name,
      ...(cat.description ? { description: cat.description } : {}),
      url: getAbsoluteUrl(`/shop?category=${encodeURIComponent(cat.id)}`),
    })),
  };
}
