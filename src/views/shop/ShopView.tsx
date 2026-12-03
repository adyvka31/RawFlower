'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Search, X } from 'lucide-react';
import { useWishlist } from '@/context/WishlistContext';
import { getOptimizedImageUrl } from '@/lib/storage';
import type { Category, Product, Slider } from '@/models';
import { ProductCard } from '@/views/components/ProductCard';
import { ScrollReveal } from '@/views/components/ScrollReveal';
import { StorefrontShell } from '@/views/components/StoreShell';
import styles from './ShopView.module.css';

interface ShopViewProps {
  products: Product[];
  categories: Category[];
  sliders: Slider[];
  initialCategory?: string;
  initialSearch?: string;
  initialView?: string;
}

export function ShopView({
  products,
  categories,
  sliders,
  initialCategory = '',
  initialSearch = '',
  initialView = '',
}: ShopViewProps) {
  const searchParams = useSearchParams();
  const queryCategory = searchParams.get('category') ?? initialCategory;
  const querySearch = searchParams.get('search') ?? initialSearch;
  const queryView = searchParams.get('view') ?? initialView;

  const { wishlistIds } = useWishlist();
  const [slideIdx, setSlideIdx] = useState(0);
  const [search, setSearch] = useState(querySearch);
  const [selectedCategory, setSelectedCategory] = useState(queryCategory);
  const [wishlistOnly, setWishlistOnly] = useState(queryView === 'wishlist');
  const pointerStartX = useRef<number | null>(null);

  useEffect(() => {
    setSelectedCategory(queryCategory);
  }, [queryCategory]);

  useEffect(() => {
    setSearch(querySearch);
  }, [querySearch]);

  useEffect(() => {
    setWishlistOnly(queryView === 'wishlist');
  }, [queryView]);

  useEffect(() => {
    if (sliders.length <= 1) return;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % sliders.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [sliders.length]);

  const handlePrevSlide = () => {
    if (sliders.length <= 1) return;
    setSlideIdx((prev) => (prev === 0 ? sliders.length - 1 : prev - 1));
  };

  const handleNextSlide = () => {
    if (sliders.length <= 1) return;
    setSlideIdx((prev) => (prev + 1) % sliders.length);
  };

  const categoryNameById = useMemo(
    () => new Map(categories.map((cat) => [cat.id, cat.name])),
    [categories]
  );

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLowerCase();
    return products.filter((product) => {
      if (wishlistOnly && !wishlistIds.includes(product.id)) {
        return false;
      }
      if (selectedCategory === 'popular' && !product.isFeatured) {
        return false;
      }
      if (
        selectedCategory &&
        selectedCategory !== 'popular' &&
        product.categoryId !== selectedCategory
      ) {
        return false;
      }
      if (term) {
        const matchName = product.name.toLowerCase().includes(term);
        const matchDesc = product.description.toLowerCase().includes(term);
        return matchName || matchDesc;
      }
      return true;
    });
  }, [products, search, selectedCategory, wishlistOnly, wishlistIds]);

  return (
    <StorefrontShell>
      <main className={`container ${styles.pageWrap}`}>
        {/* 1. Full-Width Promotional Slider */}
        {sliders.length > 0 && (
          <ScrollReveal staggerIndex={0} className={styles.sliderBlock}>
            <div
              className={styles.sliderSection}
              tabIndex={0}
              role="region"
              aria-roledescription="carousel"
              aria-label="Promotional Slider"
              onKeyDown={(e) => {
                if (e.key === 'ArrowLeft') {
                  e.preventDefault();
                  handlePrevSlide();
                } else if (e.key === 'ArrowRight') {
                  e.preventDefault();
                  handleNextSlide();
                }
              }}
              onPointerDown={(e) => {
                pointerStartX.current = e.clientX;
              }}
              onPointerUp={(e) => {
                if (pointerStartX.current === null) return;
                const delta = e.clientX - pointerStartX.current;
                pointerStartX.current = null;
                if (delta < -42) handleNextSlide();
                else if (delta > 42) handlePrevSlide();
              }}
            >
              <button
                type="button"
                className={`${styles.sliderArrow} ${styles.sliderArrowLeft}`}
                aria-label="Previous slide"
                onClick={handlePrevSlide}
              >
                <ChevronLeft size={20} />
              </button>

              <div className={styles.sliderViewport}>
                <div
                  className={styles.sliderTrack}
                  style={{
                    transform: `translate3d(-${slideIdx * 100}%, 0, 0)`,
                  }}
                >
                  {sliders.map((slide, index) => (
                    <div key={slide.id} className={styles.sliderSlide}>
                      <img
                        src={getOptimizedImageUrl(slide.imageUrl, { width: 1400 })}
                        alt={slide.title}
                        loading={index === 0 ? 'eager' : 'lazy'}
                        decoding="async"
                        className={styles.sliderImage}
                      />
                      <div className={styles.sliderOverlay}>
                        <h2 className={styles.sliderTitle}>{slide.title}</h2>
                        {slide.subtitle && (
                          <p className={styles.sliderSubtitle}>{slide.subtitle}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                className={`${styles.sliderArrow} ${styles.sliderArrowRight}`}
                aria-label="Next slide"
                onClick={handleNextSlide}
              >
                <ChevronRight size={20} />
              </button>
            </div>

            {sliders.length > 1 && (
              <div className={styles.sliderDots} role="tablist" aria-label="Slider pages">
                {sliders.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === slideIdx}
                    aria-label={`Slide ${idx + 1}`}
                    onClick={() => setSlideIdx(idx)}
                    className={`${styles.dot} ${idx === slideIdx ? styles.dotActive : ''}`}
                  />
                ))}
              </div>
            )}
          </ScrollReveal>
        )}

        {/* 2. Collection Editorial Header */}
        <ScrollReveal staggerIndex={0}>
          <div className={styles.collectionHeader}>
            <div>
              <p className={styles.collectionEyebrow}>
                RawFlower Catalog · {filteredProducts.length}{' '}
                {filteredProducts.length === 1 ? 'Bouquet' : 'Bouquets'}
              </p>
              <h1 className={styles.collectionTitle}>
                {wishlistOnly ? 'Your Wishlist' : 'Our Collection'}
              </h1>
            </div>

            <Link href="/custom-bouquet" className={styles.customBtn}>
              <Plus size={16} />
              <span>Add Custom Bouquet</span>
            </Link>
          </div>
        </ScrollReveal>

        {/* 3. Unified Category Filter & Search Toolbar */}
        <ScrollReveal staggerIndex={1}>
          <div className={styles.toolbar}>
          <div className={styles.chipRow} role="group" aria-label="Filter categories">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('');
                setWishlistOnly(false);
              }}
              className={`${styles.filterChip} ${
                !selectedCategory && !wishlistOnly ? styles.filterChipActive : ''
              }`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => {
                setWishlistOnly(false);
                setSelectedCategory('popular');
              }}
              className={`${styles.filterChip} ${
                selectedCategory === 'popular' && !wishlistOnly
                  ? styles.filterChipActive
                  : ''
              }`}
            >
              Popular
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setWishlistOnly(false);
                  setSelectedCategory(cat.id);
                }}
                className={`${styles.filterChip} ${
                  selectedCategory === cat.id && !wishlistOnly
                    ? styles.filterChipActive
                    : ''
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className={styles.searchWrap}>
            <Search size={15} className={styles.searchIcon} />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search bouquet..."
              aria-label="Search bouquets"
              className={styles.searchInput}
            />
            {search && (
              <button
                type="button"
                className={styles.searchClearBtn}
                aria-label="Clear search"
                onClick={() => setSearch('')}
              >
                <X size={13} />
              </button>
            )}
          </div>
          </div>
        </ScrollReveal>

        {/* 4. Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className={styles.emptyState}>
            <p>Belum ada buket yang sesuai dengan filter Anda.</p>
          </div>
        ) : (
          <div className={styles.productGrid}>
            {filteredProducts.map((product, idx) => (
              <ScrollReveal
                key={`${selectedCategory}-${wishlistOnly ? 'w' : 'a'}-${product.id}`}
                staggerIndex={idx % 3}
                style={{ height: '100%' }}
              >
                <ProductCard
                  product={product}
                  categoryName={categoryNameById.get(product.categoryId)}
                />
              </ScrollReveal>
            ))}
          </div>
        )}
      </main>
    </StorefrontShell>
  );
}
