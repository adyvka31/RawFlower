import type { StaticImageData } from 'next/image';

import signInShowcase from '@/assets/images/auth/signin-floral-showcase.webp';
import signUpShowcase from '@/assets/images/auth/signup-floral-showcase.webp';
import rawFlowerLogo from '@/assets/images/brand/raw-flower-logo.webp';
import wrappingBase from '@/assets/images/builder/bouquet-wrapping-base.webp';
import aboutStudio from '@/assets/images/landing/about-raw-flower-studio.webp';
import contactAtelier from '@/assets/images/landing/contact-raw-flower-atelier.webp';
import heroFloralArrangement from '@/assets/images/landing/hero-floral-arrangement.webp';
import heroPetal1 from '@/assets/images/landing/hero-petal-1.webp';
import heroPetal2 from '@/assets/images/landing/hero-petal-2.webp';
import heroPetal3 from '@/assets/images/landing/hero-petal-3.webp';
import heroPetal4 from '@/assets/images/landing/hero-petal-4.webp';
import heroPetal5 from '@/assets/images/landing/hero-petal-5.webp';
import heroRedBouquet from '@/assets/images/landing/hero-dried-red-rose.webp';
import heroWhiteBouquet from '@/assets/images/landing/hero-dried-white-rose.webp';
import packageGraduation from '@/assets/images/landing/package-graduation-bouquet.webp';
import packageSpring from '@/assets/images/landing/package-spring-bouquet.webp';
import testimonialCard1 from '@/assets/images/landing/testimonial-card-1.webp';
import testimonialCard2 from '@/assets/images/landing/testimonial-card-2.webp';
import testimonialCard3 from '@/assets/images/landing/testimonial-card-3.webp';
import testimonialFloralLeft from '@/assets/images/landing/testimonial-floral-left.webp';
import testimonialFloralRight from '@/assets/images/landing/testimonial-floral-right.webp';
import floralHeaderStrip from '@/assets/images/textures/floral-header-strip.webp';
import kraftBg from '@/assets/images/textures/kraft-cardboard-bg.webp';
import parchmentBg from '@/assets/images/textures/parchment-paper-bg.webp';
import popularCardFrame from '@/assets/images/textures/popular-card-frame.webp';

export interface BundledImageAsset {
  readonly image: StaticImageData;
  readonly alt: string;
}

/**
 * Bundled static UI assets imported directly via ES modules (`src/assets/images/`).
 * Next.js automatically hashes, optimizes (AVIF/WebP), preserves dimensions (zero CLS),
 * and generates blur placeholders for `<Image placeholder="blur" />`.
 */
export const ASSETS = {
  brand: {
    logo: {
      image: rawFlowerLogo,
      alt: 'Logo Raw Flower Atelier Florist',
    },
  },
  landing: {
    heroRedBouquet: {
      image: heroRedBouquet,
      alt: 'Buket mawar merah segar koleksi Raw Flower',
    },
    heroWhiteBouquet: {
      image: heroWhiteBouquet,
      alt: 'Buket bunga putih elegan koleksi Raw Flower',
    },
    heroFloralArrangement: {
      image: heroFloralArrangement,
      alt: 'Rangkaian bunga artisan khas Raw Flower',
    },
    heroPetals: [
      {
        image: heroPetal1,
        alt: 'Aksen kelopak bunga dekoratif Raw Flower',
      },
      {
        image: heroPetal2,
        alt: 'Aksen daun dan kelopak dekoratif Raw Flower',
      },
      {
        image: heroPetal3,
        alt: 'Aksen bunga musiman Raw Flower',
      },
      {
        image: heroPetal4,
        alt: 'Aksen rangkaian kelopak pastel Raw Flower',
      },
      {
        image: heroPetal5,
        alt: 'Aksen kelopak bunga artistik Raw Flower',
      },
    ],
    aboutStudio: {
      image: aboutStudio,
      alt: 'Studio florist dan perangkai bunga Raw Flower',
    },
    packageSpring: {
      image: packageSpring,
      alt: 'Paket buket bunga Spring Collection Raw Flower',
    },
    packageGraduation: {
      image: packageGraduation,
      alt: 'Paket buket bunga wisuda Graduation Collection Raw Flower',
    },
    testimonialFloralLeft: {
      image: testimonialFloralLeft,
      alt: 'Ornamen bunga kiri ulasan pelanggan Raw Flower',
    },
    testimonialFloralRight: {
      image: testimonialFloralRight,
      alt: 'Ornamen bunga kanan ulasan pelanggan Raw Flower',
    },
    testimonialCards: [
      {
        image: testimonialCard1,
        alt: 'Kartu testimoni pelanggan Raw Flower 1',
      },
      {
        image: testimonialCard2,
        alt: 'Kartu testimoni pelanggan Raw Flower 2',
      },
      {
        image: testimonialCard3,
        alt: 'Kartu testimoni pelanggan Raw Flower 3',
      },
    ],
    contactAtelier: {
      image: contactAtelier,
      alt: 'Hubungi Raw Flower Atelier untuk pemesanan buket bunga',
    },
  },
  textures: {
    kraftBg: {
      image: kraftBg,
      alt: 'Tekstur kertas kraft hangat dekoratif Raw Flower',
    },
    parchmentBg: {
      image: parchmentBg,
      alt: 'Tekstur kertas editorial latar belakang Raw Flower',
    },
    headerStrip: {
      image: floralHeaderStrip,
      alt: 'Tekstur banner navigasi Raw Flower',
    },
    popularCardFrame: {
      image: popularCardFrame,
      alt: 'Bingkai kartu produk populer Raw Flower',
    },
  },
  auth: {
    signInShowcase: {
      image: signInShowcase,
      alt: 'Buket bunga Raw Flower halaman masuk akun',
    },
    signUpShowcase: {
      image: signUpShowcase,
      alt: 'Buket bunga Raw Flower halaman pendaftaran akun',
    },
  },
  builder: {
    wrappingBase: {
      image: wrappingBase,
      alt: 'Kanvas kertas pembungkus dasar Custom Bouquet Raw Flower',
    },
  },
} as const;
