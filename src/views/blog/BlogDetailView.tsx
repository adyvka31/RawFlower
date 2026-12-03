import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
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

export function BlogDetailView({
  article,
  relatedArticles,
}: BlogDetailViewProps) {
  const paragraphs = article.content
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <StorefrontShell>
      <main className={`container ${styles.articleWrap}`}>
        <Link href="/blog" className={styles.backLink}>
          <ArrowLeft size={14} />
          <span>Kembali ke Blog</span>
        </Link>

        <p className={styles.articleMeta}>
          Oleh <strong>{article.author}</strong> · {formatDate(article.createdAt)}
        </p>

        <h1 className={styles.articleTitle}>{article.title}</h1>

        <img
          src={getOptimizedImageUrl(article.imageUrl, { width: 1200 })}
          alt={article.title}
          decoding="async"
          className={styles.articleHero}
        />

        <article className={styles.articleBody}>
          {paragraphs.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </article>

        {relatedArticles.length > 0 && (
          <section>
            <h2 className={styles.relatedHeading}>Related Articles</h2>
            <div className={styles.regularGrid}>
              {relatedArticles.map((related, idx) => (
                <ScrollReveal
                  key={related.id}
                  staggerIndex={idx % 3}
                  style={{ height: '100%' }}
                >
                  <Link
                    href={`/blog/${related.slug}`}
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
                          src={getOptimizedImageUrl(related.imageUrl, { width: 700 })}
                          alt={related.title}
                          loading="lazy"
                          decoding="async"
                          className={styles.cardImg}
                        />
                        <span className={styles.cardTagPill}>
                          {related.tags[0] || 'Journal'}
                        </span>
                      </div>
                      <p className={styles.cardMeta}>
                        {formatDate(related.createdAt)} · {related.author}
                      </p>
                      <h3 className={styles.regularTitle}>{related.title}</h3>
                      <p className={styles.cardSnippet}>{related.excerpt}</p>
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
            </div>
          </section>
        )}
      </main>
    </StorefrontShell>
  );
}
