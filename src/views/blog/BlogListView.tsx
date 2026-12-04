'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import { ASSETS } from '@/config/assets';
import { formatDate } from '@/lib/format';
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
  const pointerStartX = useRef<number | null>(null);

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

  return (
    <StorefrontShell>
      <main id="main-content" className={`container ${styles.pageWrap}`}>
        {/* 1. Full-Width Hero Slider */}
        {sliders.length > 0 && (
          <ScrollReveal staggerIndex={0} className={styles.sliderBlock}>
            <div
              className={styles.sliderRow}
              tabIndex={0}
              role="region"
              aria-roledescription="carousel"
              aria-label="Featured Blog Slider"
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
                        className={styles.sliderImg}
                      />
                      <div className={styles.sliderOverlay}>
                        <h2 className={styles.sliderTitle}>{slide.title}</h2>
                        {slide.subtitle && (
                          <p className={styles.sliderExcerpt}>{slide.subtitle}</p>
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
              <div className={styles.dots} role="tablist" aria-label="Slider pages">
                {sliders.map((s, idx) => (
                  <button
                    key={s.id}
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

        {/* 3. Unified Category Filter & Search Toolbar */}
        <ScrollReveal staggerIndex={1}>
          <div className={styles.toolbar}>
            <div className={styles.chipGroup} role="group" aria-label="Filter blog tags">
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
              <Search size={15} className={styles.searchIcon} />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search articles..."
                aria-label="Search blog articles"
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

        {filteredBlogs.length === 0 ? (
          <div className={styles.emptyState}>
            <p>Belum ada artikel yang sesuai dengan kata kunci atau kategori Anda.</p>
          </div>
        ) : (
          <>
            {/* 4. Top 2 Featured Articles */}
            {featuredTwo.length > 0 && (
              <section className={styles.topGrid}>
                {featuredTwo.map((article, idx) => (
                  <ScrollReveal
                    key={`${activeTag}-${article.id}`}
                    staggerIndex={idx % 2}
                    style={{ height: '100%' }}
                  >
                    <Link
                      href={`/blog/${article.slug}`}
                      className={styles.blogCard}
                    >
                      <Image
                        src={ASSETS.textures.popularCardFrame.image}
                        alt=""
                        aria-hidden="true"
                        sizes="(max-width: 960px) 48vw, 540px"
                        className={styles.cardFrameBg}
                      />
                      <div className={styles.cardInner}>
                        <div className={styles.featuredImgWrap}>
                          <img
                            src={getOptimizedImageUrl(article.imageUrl, { width: 900 })}
                            alt={article.title}
                            loading="lazy"
                            decoding="async"
                            className={styles.cardImg}
                          />
                          <span className={styles.cardTagPill}>
                            {article.tags[0] || 'Journal'}
                          </span>
                        </div>
                        <p className={styles.cardMeta}>
                          {formatDate(article.createdAt)} · {article.author}
                        </p>
                        <h2 className={styles.featuredTitle}>{article.title}</h2>
                        <p className={styles.cardSnippet}>{article.excerpt}</p>
                        <div className={styles.cardFooter}>
                          <span data-pos-btn className={styles.readBtn}>
                            <span>Read Article</span>
                            <ArrowRight size={13} />
                          </span>
                        </div>
                      </div>
                    </Link>
                  </ScrollReveal>
                ))}
              </section>
            )}

            {/* 5. Remaining 3-column grid */}
            {restArticles.length > 0 && (
              <section className={styles.regularGrid}>
                {restArticles.map((article, idx) => (
                  <ScrollReveal
                    key={`${activeTag}-${article.id}`}
                    staggerIndex={idx % 3}
                    style={{ height: '100%' }}
                  >
                    <Link
                      href={`/blog/${article.slug}`}
                      className={styles.blogCard}
                    >
                      <Image
                        src={ASSETS.textures.popularCardFrame.image}
                        alt=""
                        aria-hidden="true"
                        sizes="(max-width: 960px) 46vw, 360px"
                        className={styles.cardFrameBg}
                      />
                      <div className={styles.cardInner}>
                        <div className={styles.regularImgWrap}>
                          <img
                            src={getOptimizedImageUrl(article.imageUrl, { width: 700 })}
                            alt={article.title}
                            loading="lazy"
                            decoding="async"
                            className={styles.cardImg}
                          />
                          <span className={styles.cardTagPill}>
                            {article.tags[0] || 'Journal'}
                          </span>
                        </div>
                        <p className={styles.cardMeta}>
                          {formatDate(article.createdAt)} · {article.author}
                        </p>
                        <h2 className={styles.regularTitle}>{article.title}</h2>
                        <p className={styles.cardSnippet}>{article.excerpt}</p>
                        <div className={styles.cardFooter}>
                          <span data-pos-btn className={styles.readBtn}>
                            <span>Read Article</span>
                            <ArrowRight size={13} />
                          </span>
                        </div>
                      </div>
                    </Link>
                  </ScrollReveal>
                ))}
              </section>
            )}
          </>
        )}
      </main>
    </StorefrontShell>
  );
}
