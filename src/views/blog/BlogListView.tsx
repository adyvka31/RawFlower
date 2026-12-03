'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { getOptimizedImageUrl } from '@/lib/storage';
import type { Blog, Slider } from '@/models';
import { ScrollReveal } from '@/views/components/ScrollReveal';
import { StorefrontShell } from '@/views/components/StoreShell';
import styles from './BlogViews.module.css';

interface BlogListViewProps {
  blogs: Blog[];
  sliders: Slider[];
}

const BLOG_FILTERS = ['All', 'Popular', 'Fresh Flower', 'Dummy Flower', 'Snack Bouquet'];

export function BlogListView({ blogs, sliders }: BlogListViewProps) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [activeTag, setActiveTag] = useState('All');
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (sliders.length <= 1) return;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % sliders.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [sliders.length]);

  const filteredBlogs = useMemo(() => {
    const term = search.trim().toLowerCase();
    return blogs.filter((article) => {
      const matchesTag =
        activeTag === 'All' ||
        article.tags.some((t) => t.toLowerCase() === activeTag.toLowerCase());
      const matchesTerm =
        !term ||
        article.title.toLowerCase().includes(term) ||
        article.excerpt.toLowerCase().includes(term);
      return matchesTag && matchesTerm;
    });
  }, [blogs, activeTag, search]);

  const featuredTwo = filteredBlogs.slice(0, 2);
  const restArticles = filteredBlogs.slice(2);
  const activeSlide = sliders[slideIdx] ?? sliders[0];

  return (
    <StorefrontShell>
      <main className={`container ${styles.pageWrap}`}>
        {/* Hero Slider */}
        {activeSlide && (
          <ScrollReveal staggerIndex={0}>
            <div className={styles.sliderRow}>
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
                  className={styles.sliderImg}
                />
                <div className={styles.sliderOverlay}>
                  <h1 className={styles.sliderTitle}>{activeSlide.title}</h1>
                  {activeSlide.subtitle && (
                    <p className={styles.sliderExcerpt}>{activeSlide.subtitle}</p>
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

            <div className={styles.dots}>
              {sliders.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  aria-label={`Slide ${idx + 1}`}
                  onClick={() => setSlideIdx(idx)}
                  className={`${styles.dot} ${idx === slideIdx ? styles.dotActive : ''}`}
                />
              ))}
            </div>
          </ScrollReveal>
        )}

        {/* Filter Chips & Search */}
        <ScrollReveal staggerIndex={1}>
          <div className={styles.filterRow}>
          <div className={styles.chipGroup}>
            {BLOG_FILTERS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setActiveTag(tag)}
                className={`${styles.chip} ${
                  activeTag === tag ? styles.chipActive : ''
                }`}
              >
                {tag === 'All' ? 'Semua' : tag}
              </button>
            ))}
          </div>

          <div className={styles.searchWrap}>
            <Search size={14} className={styles.searchIcon} />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search"
              aria-label="Search blog articles"
              className={styles.searchInput}
            />
          </div>
          </div>
        </ScrollReveal>

        {/* 2 Large Featured */}
        {featuredTwo.length > 0 && (
          <section className={styles.topGrid}>
            {featuredTwo.map((article, idx) => (
              <ScrollReveal key={`${activeTag}-${article.id}`} staggerIndex={idx % 2}>
                <Link
                  href={`/blog/${article.slug}`}
                  className={styles.featuredCard}
                >
                  <div className={styles.featuredImgWrap}>
                    <img
                      src={getOptimizedImageUrl(article.imageUrl, { width: 900 })}
                      alt={article.title}
                      loading="lazy"
                      decoding="async"
                      className={styles.cardImg}
                    />
                  </div>
                  <h2 className={styles.featuredTitle}>{article.title}</h2>
                  <p className={styles.cardSnippet}>{article.excerpt}</p>
                </Link>
              </ScrollReveal>
            ))}
          </section>
        )}

        {/* Remaining 3-column grid */}
        {restArticles.length > 0 && (
          <section className={styles.regularGrid}>
            {restArticles.map((article, idx) => (
              <ScrollReveal key={`${activeTag}-${article.id}`} staggerIndex={idx % 3}>
                <Link
                  href={`/blog/${article.slug}`}
                  className={styles.regularCard}
                >
                  <div className={styles.regularImgWrap}>
                    <img
                      src={getOptimizedImageUrl(article.imageUrl, { width: 700 })}
                      alt={article.title}
                      loading="lazy"
                      decoding="async"
                      className={styles.cardImg}
                    />
                  </div>
                  <h2 className={styles.regularTitle}>{article.title}</h2>
                  <p className={styles.cardSnippet}>{article.excerpt}</p>
                </Link>
              </ScrollReveal>
            ))}
          </section>
        )}
      </main>
    </StorefrontShell>
  );
}
