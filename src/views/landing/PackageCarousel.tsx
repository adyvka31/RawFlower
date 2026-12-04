'use client';

import Image, { type StaticImageData } from 'next/image';
import Link from 'next/link';
import { useMemo, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import bouquetRose from '@/assets/images/catalog/bouquet-rose.webp';
import { ASSETS } from '@/config/assets';
import { getOptimizedImageUrl } from '@/lib/storage';
import type { Category } from '@/models';
import { ScrollReveal } from '@/views/components/ScrollReveal';
import styles from './PackageCarousel.module.css';

interface PackageCardItem {
  id: string;
  title: string;
  subtitle: string;
  image: StaticImageData | string;
  alt: string;
  href: string;
}

const FALLBACK_IMAGES: ReadonlyArray<StaticImageData> = [
  ASSETS.landing.packageSpring.image,
  ASSETS.landing.packageGraduation.image,
  ASSETS.landing.heroFloralArrangement.image,
  bouquetRose,
];

const STATIC_PACKAGES: PackageCardItem[] = [
  {
    id: 'spring-flowers',
    title: 'Spring Flowers',
    subtitle: 'Seasonal Hand-Tied Blooms',
    image: ASSETS.landing.packageSpring.image,
    alt: ASSETS.landing.packageSpring.alt,
    href: '/shop?category=cat-fresh-flower',
  },
  {
    id: 'graduation',
    title: 'Graduation',
    subtitle: 'Celebration Basket & Bouquets',
    image: ASSETS.landing.packageGraduation.image,
    alt: ASSETS.landing.packageGraduation.alt,
    href: '/shop?category=cat-snack-bouquet',
  },
  {
    id: 'signature-blooms',
    title: 'Signature Blooms',
    subtitle: 'Modern Artisan Arrangements',
    image: ASSETS.landing.heroFloralArrangement.image,
    alt: ASSETS.landing.heroFloralArrangement.alt,
    href: '/shop?category=cat-letterbox',
  },
  {
    id: 'romantic-roses',
    title: 'Romantic Roses',
    subtitle: 'Velvet Roses & Dried Accents',
    image: bouquetRose,
    alt: 'Buket mawar merah romantis paket spesial RawFlower',
    href: '/shop?category=cat-dummy-flower',
  },
  {
    id: 'custom-atelier',
    title: 'Custom Atelier',
    subtitle: 'Design Your Own Bouquet',
    image: ASSETS.landing.aboutStudio.image,
    alt: ASSETS.landing.aboutStudio.alt,
    href: '/custom-bouquet',
  },
];

function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

function getSlotClassName(offset: number): string {
  if (offset === 0) return styles.cardSlotCenter;
  if (offset === -1) return styles.cardSlotLeft;
  if (offset === 1) return styles.cardSlotRight;
  return offset < 0 ? styles.cardSlotBackLeft : styles.cardSlotBackRight;
}

const VIRTUAL_OFFSETS = [-2, -1, 0, 1, 2] as const;

interface PackageCarouselProps {
  categories?: Category[];
}

export function PackageCarousel({ categories }: PackageCarouselProps) {
  const packages = useMemo<PackageCardItem[]>(() => {
    if (!categories || categories.length === 0) {
      return STATIC_PACKAGES;
    }

    const ordered = [...categories].sort(
      (a, b) => Number(Boolean(b.isPopular)) - Number(Boolean(a.isPopular))
    );

    const mapped: PackageCardItem[] = ordered.map((cat, idx) => ({
      id: cat.id,
      title: cat.name,
      subtitle: cat.description?.trim() || 'Artisan Curated Bouquet',
      image: cat.imageUrl?.trim()
        ? cat.imageUrl.trim()
        : FALLBACK_IMAGES[idx % FALLBACK_IMAGES.length],
      alt: `Koleksi paket ${cat.name} RawFlower`,
      href: `/shop?category=${encodeURIComponent(cat.id)}`,
    }));

    mapped.push({
      id: 'custom-atelier',
      title: 'Custom Atelier',
      subtitle: 'Design Your Own Bouquet',
      image: ASSETS.landing.aboutStudio.image,
      alt: ASSETS.landing.aboutStudio.alt,
      href: '/custom-bouquet',
    });

    while (mapped.length < 5) {
      const filler = STATIC_PACKAGES[mapped.length % STATIC_PACKAGES.length];
      mapped.push({
        ...filler,
        id: `${filler.id}-pad-${mapped.length}`,
      });
    }

    return mapped;
  }, [categories]);

  const [step, setStep] = useState(1);
  const pointerStartX = useRef<number | null>(null);
  const total = packages.length;
  const activeIndex = mod(step, total);

  const handlePrev = () => setStep((s) => s - 1);
  const handleNext = () => setStep((s) => s + 1);

  const handleSelectDot = (targetIndex: number) => {
    let diff = targetIndex - activeIndex;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    setStep((s) => s + diff);
  };

  return (
    <div>
      <ScrollReveal staggerIndex={0}>
        <h2 className={styles.heading}>
          <span className={styles.exploreBold}>Explore</span> Our Package
        </h2>
      </ScrollReveal>

      <ScrollReveal staggerIndex={1}>
        <div
          className={styles.stage}
          tabIndex={0}
          role="region"
          aria-roledescription="carousel"
          aria-label="Explore Our Package"
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') {
              e.preventDefault();
              handlePrev();
            } else if (e.key === 'ArrowRight') {
              e.preventDefault();
              handleNext();
            }
          }}
          onPointerDown={(e) => {
            pointerStartX.current = e.clientX;
          }}
          onPointerUp={(e) => {
            if (pointerStartX.current === null) return;
            const delta = e.clientX - pointerStartX.current;
            pointerStartX.current = null;
            if (delta < -42) handleNext();
            else if (delta > 42) handlePrev();
          }}
        >
          <button
            type="button"
            className={`${styles.arrowBtn} ${styles.arrowLeft}`}
            aria-label="Previous package"
            onClick={handlePrev}
          >
            <ChevronLeft size={20} />
          </button>

          {/* Every card uses the exact same <Link> element so React preserves DOM identity
              and CSS transitions run smoothly on every slot change (-2 <-> -1 <-> 0 <-> +1 <-> +2). */}
          <div className={styles.track3d}>
            {VIRTUAL_OFFSETS.map((offset) => {
              const virtualIdx = step + offset;
              const pkg = packages[mod(virtualIdx, total)];
              const slotClass = getSlotClassName(offset);
              const isCenter = offset === 0;

              return (
                <Link
                  key={virtualIdx}
                  href={pkg.href}
                  onClick={(e) => {
                    if (!isCenter) {
                      e.preventDefault();
                      setStep(virtualIdx);
                    }
                  }}
                  aria-label={isCenter ? pkg.title : `Focus ${pkg.title}`}
                  className={`${styles.card3d} ${slotClass}`}
                >
                  <div className={styles.frame}>
                    <div className={styles.photoBox}>
                      {typeof pkg.image === 'string' ? (
                        <img
                          src={getOptimizedImageUrl(pkg.image, { width: 820 })}
                          alt={pkg.alt}
                          width={456}
                          height={456}
                          className={styles.photo}
                          loading="lazy"
                          decoding="async"
                        />
                      ) : (
                        <Image
                          src={pkg.image}
                          alt={pkg.alt}
                          className={styles.photo}
                          sizes="(max-width: 720px) 72vw, 456px"
                          placeholder="blur"
                        />
                      )}
                      <div className={styles.photoVignette} />
                    </div>
                  </div>
                  <div className={styles.labelPlate}>
                    <span className={styles.labelTitle}>{pkg.title}</span>
                    <span
                      className={`${styles.labelSub} ${
                        isCenter ? '' : styles.labelSubHidden
                      }`}
                    >
                      <span>{pkg.subtitle}</span>
                      <ArrowRight size={11} />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>

          <button
            type="button"
            className={`${styles.arrowBtn} ${styles.arrowRight}`}
            aria-label="Next package"
            onClick={handleNext}
          >
            <ChevronRight size={20} />
          </button>
        </div>

        <div className={styles.dots} role="group" aria-label="Pilih slide paket">
          {packages.map((pkg, idx) => (
            <button
              key={pkg.id}
              type="button"
              aria-current={idx === activeIndex ? 'true' : undefined}
              aria-label={`Tampilkan paket ${pkg.title}`}
              onClick={() => handleSelectDot(idx)}
              className={`${styles.dot} ${idx === activeIndex ? styles.dotActive : ''}`}
            />
          ))}
        </div>
      </ScrollReveal>
    </div>
  );
}
