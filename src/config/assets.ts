export interface StaticImageAsset {
  readonly src: string;
  readonly width: number;
  readonly height: number;
  readonly alt: string;
}

/**
 * Curated public static assets with exact dimensions (zero CLS) and SEO alt text.
 * Dynamic catalog, blog, slider, and custom-item images live in `storage-seed/`
 * and are served from Firebase Storage in production.
 */
export const ASSETS = {
  brand: {
    logo: {
      src: '/images/brand/raw-flower-logo.webp',
      width: 512,
      height: 512,
      alt: 'Logo Raw Flower Atelier Florist',
    },
    ogBanner: {
      src: '/images/brand/raw-flower-og-banner.webp',
      width: 1200,
      height: 630,
      alt: 'Raw Flower — Handcrafted Floral Bouquets & Custom Bouquet Studio',
    },
  },
  landing: {
    heroRedBouquet: {
      src: '/images/landing/hero-red-bouquet.webp',
      width: 293,
      height: 900,
      alt: 'Buket mawar merah segar koleksi Raw Flower',
    },
    heroWhiteBouquet: {
      src: '/images/landing/hero-white-bouquet.webp',
      width: 376,
      height: 900,
      alt: 'Buket bunga putih elegan koleksi Raw Flower',
    },
    heroFloralArrangement: {
      src: '/images/landing/hero-floral-arrangement.webp',
      width: 736,
      height: 732,
      alt: 'Rangkaian bunga artisan khas Raw Flower',
    },
    heroPetals: [
      {
        src: '/images/landing/hero-petal-1.webp',
        width: 500,
        height: 402,
        alt: 'Aksen kelopak bunga dekoratif Raw Flower',
      },
      {
        src: '/images/landing/hero-petal-2.webp',
        width: 289,
        height: 380,
        alt: 'Aksen daun dan kelopak dekoratif Raw Flower',
      },
      {
        src: '/images/landing/hero-petal-3.webp',
        width: 371,
        height: 460,
        alt: 'Aksen bunga musiman Raw Flower',
      },
      {
        src: '/images/landing/hero-petal-4.webp',
        width: 478,
        height: 417,
        alt: 'Aksen rangkaian kelopak pastel Raw Flower',
      },
      {
        src: '/images/landing/hero-petal-5.webp',
        width: 452,
        height: 429,
        alt: 'Aksen kelopak bunga artistik Raw Flower',
      },
    ],
    aboutStudio: {
      src: '/images/landing/about-raw-flower-studio.webp',
      width: 1200,
      height: 800,
      alt: 'Studio florist dan perangkai bunga Raw Flower',
    },
    packageSpring: {
      src: '/images/landing/package-spring-bouquet.webp',
      width: 666,
      height: 1000,
      alt: 'Paket buket bunga Spring Collection Raw Flower',
    },
    packageGraduation: {
      src: '/images/landing/package-graduation-bouquet.webp',
      width: 1000,
      height: 750,
      alt: 'Paket buket bunga wisuda Graduation Collection Raw Flower',
    },
    testimonialFloralLeft: {
      src: '/images/landing/testimonial-floral-left.webp',
      width: 411,
      height: 475,
      alt: 'Ornamen bunga kiri ulasan pelanggan Raw Flower',
    },
    testimonialFloralRight: {
      src: '/images/landing/testimonial-floral-right.webp',
      width: 411,
      height: 475,
      alt: 'Ornamen bunga kanan ulasan pelanggan Raw Flower',
    },
    testimonialCards: [
      {
        src: '/images/landing/testimonial-card-1.webp',
        width: 900,
        height: 507,
        alt: 'Kartu testimoni pelanggan Raw Flower 1',
      },
      {
        src: '/images/landing/testimonial-card-2.webp',
        width: 900,
        height: 505,
        alt: 'Kartu testimoni pelanggan Raw Flower 2',
      },
      {
        src: '/images/landing/testimonial-card-3.webp',
        width: 900,
        height: 530,
        alt: 'Kartu testimoni pelanggan Raw Flower 3',
      },
    ],
    contactAtelier: {
      src: '/images/landing/contact-raw-flower-atelier.webp',
      width: 736,
      height: 981,
      alt: 'Hubungi Raw Flower Atelier untuk pemesanan buket bunga',
    },
  },
  textures: {
    parchmentBg: {
      src: '/images/textures/parchment-paper-bg.webp',
      width: 1400,
      height: 910,
      alt: 'Tekstur kertas editorial latar belakang Raw Flower',
    },
    headerStrip: {
      src: '/images/textures/floral-header-strip.webp',
      width: 1039,
      height: 661,
      alt: 'Tekstur banner navigasi Raw Flower',
    },
    popularCardFrame: {
      src: '/images/textures/popular-card-frame.webp',
      width: 885,
      height: 590,
      alt: 'Bingkai kartu produk populer Raw Flower',
    },
  },
  auth: {
    signInShowcase: {
      src: '/images/auth/signin-floral-showcase.webp',
      width: 736,
      height: 981,
      alt: 'Buket bunga Raw Flower halaman masuk akun',
    },
    signUpShowcase: {
      src: '/images/auth/signup-floral-showcase.webp',
      width: 663,
      height: 1000,
      alt: 'Buket bunga Raw Flower halaman pendaftaran akun',
    },
  },
  builder: {
    wrappingBase: {
      src: '/images/builder/bouquet-wrapping-base.webp',
      width: 900,
      height: 900,
      alt: 'Kanvas kertas pembungkus dasar Custom Bouquet Raw Flower',
    },
  },
} as const satisfies Record<string, unknown>;
