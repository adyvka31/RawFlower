'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  Link2,
  Type,
} from 'lucide-react';
import { ASSETS } from '@/config/assets';
import { formatDate } from '@/lib/format';
import { getOptimizedImageUrl } from '@/lib/storage';
import type { Blog } from '@/models';
import { ScrollReveal } from '@/views/components/ScrollReveal';
import { StorefrontShell } from '@/views/components/StoreShell';
import styles from './BlogViews.module.css';

interface BlogDetailViewProps {
  article: Blog;
  relatedArticles: Blog[];
}

function estimateReadingMinutes(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 180));
}

function ReadingProgressBar() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const updateProgress = () => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setProgress(0);
        return;
      }
      const next = Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100));
      setProgress(next);
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    return () => window.removeEventListener('scroll', updateProgress);
  }, []);

  return (
    <div className={styles.readingProgressTrack} aria-hidden="true">
      <div
        className={styles.readingProgressFill}
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

function RelatedArticleCard({
  article,
  staggerIndex,
}: {
  article: Blog;
  staggerIndex: number;
}) {
  return (
    <ScrollReveal staggerIndex={staggerIndex} style={{ height: '100%' }}>
      <Link href={`/blog/${article.slug}`} className={styles.blogCard}>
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
          <h3 className={styles.regularTitle}>{article.title}</h3>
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
  );
}

export function BlogDetailView({
  article,
  relatedArticles,
}: BlogDetailViewProps) {
  const [largeText, setLargeText] = useState(false);
  const [copied, setCopied] = useState(false);

  const paragraphs = article.content
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  const readMinutes = estimateReadingMinutes(article.content);
  const primaryTag = article.tags[0] || 'Floral Journal';
  const authorInitial = article.author.trim().charAt(0).toUpperCase() || 'R';

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  return (
    <StorefrontShell>
      <ReadingProgressBar />

      <main id="main-content" className={`container ${styles.detailPageWrap}`}>
        {/* Breadcrumb Navigation */}
        <nav className={styles.breadcrumbBar} aria-label="Breadcrumb">
          <div className={styles.breadcrumbs}>
            <Link href="/" className={styles.crumbLink}>
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/blog" className={styles.crumbLink}>
              Journal
            </Link>
            <span aria-hidden="true">/</span>
            <span className={styles.crumbCurrent}>{article.title}</span>
          </div>

          <Link href="/blog" className={styles.backLink}>
            <ArrowLeft size={14} />
            <span>Kembali ke Blog</span>
          </Link>
        </nav>

        {/* Centered Editorial Reading Column */}
        <div className={styles.articleContainer}>
          <header className={styles.articleHeader}>
            <div className={styles.articleTopMeta}>
              <span className={styles.articleTagBadge}>{primaryTag}</span>
              <span className={styles.articleReadTime}>
                <Clock size={13} aria-hidden="true" />
                <span>{readMinutes} menit baca</span>
              </span>
            </div>

            <h1 className={styles.articleTitle}>{article.title}</h1>
            <p className={styles.articleExcerpt}>{article.excerpt}</p>

            <div className={styles.bylineBar}>
              <div className={styles.authorBlock}>
                <span className={styles.authorAvatar} aria-hidden="true">
                  {authorInitial}
                </span>
                <div>
                  <p className={styles.authorName}>{article.author}</p>
                  <p className={styles.authorDate}>
                    Dipublikasikan {formatDate(article.createdAt)}
                  </p>
                </div>
              </div>

              <div className={styles.readerControls}>
                <button
                  type="button"
                  aria-pressed={largeText}
                  onClick={() => setLargeText((prev) => !prev)}
                  className={`${styles.controlBtn} ${
                    largeText ? styles.controlBtnActive : ''
                  }`}
                >
                  <Type size={13} />
                  <span>{largeText ? 'Teks Besar' : 'Ukuran Teks'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => void handleCopyUrl()}
                  className={`${styles.controlBtn} ${
                    copied ? styles.controlBtnActive : ''
                  }`}
                >
                  {copied ? <Check size={13} /> : <Link2 size={13} />}
                  <span>{copied ? 'Tautan Disalin' : 'Salin Tautan'}</span>
                </button>
              </div>
            </div>
          </header>

          {/* Framed Hero Image */}
          <div className={styles.articleHeroCard}>
            <Image
              src={ASSETS.textures.popularCardFrame.image}
              alt=""
              aria-hidden="true"
              sizes="(max-width: 960px) 92vw, 860px"
              className={styles.articleHeroFrameBg}
            />
            <div className={styles.articleHeroImgWrap}>
              <img
                src={getOptimizedImageUrl(article.imageUrl, { width: 1200 })}
                alt={article.title}
                decoding="async"
                className={styles.articleHero}
              />
            </div>
          </div>

          {/* Paper Editorial Body */}
          <article className={styles.articlePaper}>
            <div
              className={`${styles.articleBody} ${
                largeText ? styles.articleBodyLarge : ''
              }`}
            >
              {paragraphs.map((paragraph, idx) => (
                <p
                  key={idx}
                  className={idx === 0 ? styles.articleParagraphFirst : undefined}
                >
                  {paragraph}
                </p>
              ))}
            </div>

            {article.tags.length > 0 && (
              <div className={styles.articleTagsFooter}>
                <span className={styles.tagsCaption}>Topik :</span>
                {article.tags.map((tag) => (
                  <span key={tag} className={styles.articleTagChip}>
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </article>

          {/* Atelier Studio Callout */}
          <ScrollReveal>
            <aside className={styles.atelierNoteCard}>
              <Image
                src={ASSETS.textures.parchmentBg.image}
                alt={ASSETS.textures.parchmentBg.alt}
                sizes="(max-width: 960px) 92vw, 860px"
                className={styles.atelierNoteBg}
              />
              <div className={styles.atelierNoteInner}>
                <div className={styles.atelierNoteContent}>
                  <p className={styles.atelierNoteEyebrow}>
                    Raw Flower Atelier
                  </p>
                  <h2 className={styles.atelierNoteTitle}>
                    Bawa Keharuman Cerita Ini ke Momen Spesial Anda
                  </h2>
                  <p className={styles.atelierNoteCopy}>
                    Jelajahi rangkaian bunga segar kurasi kami atau susun sendiri
                    kombinasi warna dan bunga favorit Anda di studio interaktif.
                  </p>
                </div>

                <div className={styles.atelierNoteActions}>
                  <Link href="/shop" className={styles.atelierPrimaryBtn}>
                    <span>Explore Bouquets</span>
                    <ArrowRight size={14} />
                  </Link>
                  <Link
                    href="/custom-bouquet"
                    className={styles.atelierSecondaryBtn}
                  >
                    <span>Custom Studio</span>
                  </Link>
                </div>
              </div>
            </aside>
          </ScrollReveal>
        </div>

        {/* Related Articles at Full Container Width */}
        {relatedArticles.length > 0 && (
          <ScrollReveal className={styles.relatedReveal}>
            <section>
              <div className={styles.relatedHeader}>
                <div>
                  <p className={styles.relatedEyebrow}>Journal Curations</p>
                  <h2 className={styles.relatedHeading}>
                    Related{' '}
                    <span className={styles.relatedHeadingItalic}>
                      Articles
                    </span>
                  </h2>
                </div>
                <Link href="/blog" className={styles.viewAllBtn}>
                  <span>Lihat Semua Artikel</span>
                  <ArrowRight size={14} />
                </Link>
              </div>

              <div className={styles.regularGrid}>
                {relatedArticles.map((related, idx) => (
                  <RelatedArticleCard
                    key={related.id}
                    article={related}
                    staggerIndex={idx % 3}
                  />
                ))}
              </div>
            </section>
          </ScrollReveal>
        )}
      </main>
    </StorefrontShell>
  );
}
