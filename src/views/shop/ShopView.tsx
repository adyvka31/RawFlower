'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Search } from 'lucide-react';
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

  const activeSlide = sliders[slideIdx] ?? sliders[0];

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
        {/* 1. Promotional Slider */}
        {activeSlide && (
          <div>
            <div className={styles.sliderSection}>
              <button
                type="button"
                className={styles.sliderArrow}
                aria-label="Previous slide"
                onClick={() =>
                  setSlideIdx((prev) =>
                    prev === 0 ? sliders.length - 1 : prev - 1
                  )
                }
              >
                <ChevronLeft size={20} />
              </button>

              <div className={styles.sliderViewport}>
                <img
                  src={getOptimizedImageUrl(activeSlide.imageUrl, { width: 1400 })}
                  alt={activeSlide.title}
                  decoding="async"
                  className={styles.sliderImage}
                />
                <div className={styles.sliderOverlay}>
                  <h2 className={styles.sliderTitle}>{activeSlide.title}</h2>
                  {activeSlide.subtitle && (
                    <p className={styles.sliderSubtitle}>{activeSlide.subtitle}</p>
                  )}
                </div>
              </div>

              <button
                type="button"
                className={styles.sliderArrow}
                aria-label="Next slide"
                onClick={() =>
                  setSlideIdx((prev) => (prev + 1) % sliders.length)
                }
              >
                <ChevronRight size={20} />
              </button>
            </div>

            <div className={styles.sliderDots}>
              {sliders.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  aria-label={`Slide ${idx + 1}`}
                  onClick={() => setSlideIdx(idx)}
                  className={`${styles.dot} ${idx === slideIdx ? styles.dotActive : ''}`}
                />
              ))}
            </div>
          </div>
        )}

        {/* 2. Action Bar: + Add custom bouquet & Search */}
        <div className={styles.actionRow}>
          <Link href="/custom-bouquet" className={styles.customBtn}>
            <Plus size={16} />
            <span>Add custom bouquet</span>
          </Link>

          <div className={styles.searchWrap}>
            <Search size={15} className={styles.searchIcon} />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search"
              aria-label="Search bouquets"
              className={styles.searchInput}
            />
          </div>
        </div>

        {/* 3. Collection Header & Category Filter */}
        <div className={styles.collectionHeader}>
          <h1 className={styles.collectionTitle}>
            {wishlistOnly ? 'Your Wishlist' : 'Our Collection'}
          </h1>

          <div className={styles.sortControl}>
            {wishlistOnly && (
              <button
                type="button"
                onClick={() => setWishlistOnly(false)}
                style={{
                  fontSize: '0.75rem',
                  textDecoration: 'underline',
                  marginRight: 8,
                }}
              >
                Show All
              </button>
            )}
            <label htmlFor="category-filter">Sort by :</label>
            <select
              id="category-filter"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className={styles.categorySelect}
            >
              <option value="">Choose a category</option>
              <option value="popular">Popular</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 4. Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className={styles.emptyState}>
            <p>Belum ada buket yang sesuai dengan filter Anda.</p>
          </div>
        ) : (
          <div className={styles.productGrid}>
            {filteredProducts.map((product, idx) => (
              <ScrollReveal key={product.id} staggerIndex={idx % 3}>
                <ProductCard product={product} />
              </ScrollReveal>
            ))}
          </div>
        )}
      </main>
    </StorefrontShell>
  );
}
