'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Heart } from 'lucide-react';
import { ASSETS } from '@/config/assets';
import { useWishlist } from '@/context/WishlistContext';
import { LANDING_TESTIMONIALS } from '@/data/fallback';
import { formatCurrency, formatDate } from '@/lib/format';
import { getOptimizedImageUrl } from '@/lib/storage';
import type { Blog, Category, Product } from '@/models';
import { StorefrontShell } from '@/views/components/StoreShell';
import { ContactSection } from './ContactSection';
import { PackageCarousel } from './PackageCarousel';
import styles from './LandingView.module.css';

interface LandingViewProps {
  categories: Category[];
  popularProducts: Product[];
  blogs: Blog[];
}

export function LandingView({
  categories,
  popularProducts,
  blogs,
}: LandingViewProps) {
  const { isWishlisted, toggleWishlist } = useWishlist();

  const categoryNameById = new Map(categories.map((c) => [c.id, c.name]));

  const featuredBlog = blogs[0];
  const secondaryBlogs = blogs.slice(1, 4);

  return (
    <StorefrontShell>
      <main>
        {/* 1. Hero Section */}
        <section className={styles.heroSection}>
          <Image
            src={ASSETS.landing.heroRedBouquet.image}
            alt={ASSETS.landing.heroRedBouquet.alt}
            className={styles.heroFlowerLeft}
            priority
          />
          <Image
            src={ASSETS.landing.heroWhiteBouquet.image}
            alt={ASSETS.landing.heroWhiteBouquet.alt}
            className={styles.heroFlowerRight}
            priority
          />

          <div className={`container ${styles.heroContainer}`}>
            <div className={styles.heroHeader}>
              <h1 className={styles.heroTitle}>
                A <strong style={{ fontWeight: 700 }}>bloom</strong> for
                <span className={styles.heroTitleSecondLine}>
                  <span className={styles.heroTitleEm}>precious</span>{' '}
                  <span className={`${styles.heroTitleEm} ${styles.heroTitleUnderline}`}>
                    person.
                  </span>
                </span>
              </h1>
            </div>

            <div className={styles.heroImageFrame}>
              <Image
                src={ASSETS.landing.heroFloralArrangement.image}
                alt={ASSETS.landing.heroFloralArrangement.alt}
                className={styles.heroImage}
                placeholder="blur"
                priority
              />
            </div>
          </div>
        </section>

        {/* 2. Quick Category Navigation Bar */}
        <section className={styles.categoryStrip} aria-label="Product Categories">
          <Image
            src={ASSETS.textures.headerStrip.image}
            alt={ASSETS.textures.headerStrip.alt}
            className={styles.categoryStripBg}
          />
          <Link href="/shop?category=cat-fresh-flower" className={styles.categoryStripItem}>
            Fresh Flower
          </Link>
          <Link href="/shop?category=cat-dummy-flower" className={styles.categoryStripItem}>
            Dummy Flower
          </Link>
          <Link href="/shop?category=cat-snack-bouquet" className={styles.categoryStripItem}>
            Snack Bouquet
          </Link>
          <Link href="/custom-bouquet" className={styles.categoryStripItem}>
            Custom Bouquet
          </Link>
        </section>

        {/* 3. About Us Split */}
        <section id="about" className={styles.aboutSection}>
          <div className={styles.aboutImageWrap}>
            <Image
              src={ASSETS.landing.aboutStudio.image}
              alt={ASSETS.landing.aboutStudio.alt}
              className={styles.aboutImage}
              placeholder="blur"
            />
          </div>
          <div className={styles.aboutContent}>
            <h2 className={styles.aboutTitle}>
              Made a Beauty
              <br />
              <span className={styles.flowerBold}>Flowers</span>
            </h2>
            <p className={styles.aboutText}>
              <strong>Rawflower.id</strong> is more than just a flower shop, it’s
              a place where emotion meets artistry. Every bouquet is handcrafted
              with care, combining natural beauty with a modern aesthetic to
              create meaningful floral experiences.
            </p>
            <p className={styles.aboutText}>
              Rooted in local creativity, Raw Flower aims to make beautiful blooms
              accessible for everyone, from close friends to distant hearts. We
              believe flowers hold stories, and we’re here to help you tell yours.
            </p>
            <a href="#contact" className={styles.ctaBtn}>
              <span>Contact Us</span>
              <ArrowRight size={14} />
            </a>
          </div>
        </section>

        {/* 4. Explore Our Package */}
        <section className={styles.packageSection}>
          <Image
            src={ASSETS.textures.parchmentBg.image}
            alt={ASSETS.textures.parchmentBg.alt}
            className={styles.parchmentLayer}
          />
          <div className={`container ${styles.packageInner}`}>
            <PackageCarousel />
          </div>
        </section>

        {/* 5. Popular Selection */}
        <section className={styles.popularSection}>
          <div className="container">
            <div className={styles.sectionTopBar}>
              <h2 className={styles.sectionTitleLeft}>
                a <span className={styles.popularBold}>Popular</span> selection
              </h2>
              <Link href="/shop" className={styles.ctaBtn}>
                <span>See All Product</span>
                <ArrowRight size={14} />
              </Link>
            </div>

            <div className={styles.popularGrid}>
              {popularProducts.slice(0, 3).map((product) => {
                const wishlisted = isWishlisted(product.id);
                return (
                  <article key={product.id} className={styles.popularCard}>
                    <Image
                      src={ASSETS.textures.popularCardFrame.image}
                      alt={ASSETS.textures.popularCardFrame.alt}
                      className={styles.popularFrameBg}
                    />
                    <div className={styles.popularCardContent}>
                      <div className={styles.popularPhotoWrap}>
                        <Link href={`/shop/${product.id}`}>
                          <img
                            src={getOptimizedImageUrl(
                              product.images[0] || '/logo.webp',
                              { width: 700 }
                            )}
                            alt={product.name}
                            className={styles.popularPhoto}
                          />
                        </Link>
                        <button
                          type="button"
                          className={styles.heartOverlayBtn}
                          aria-label={`Simpan ${product.name} ke wishlist`}
                          onClick={() => toggleWishlist(product.id)}
                        >
                          <Heart
                            size={16}
                            fill={wishlisted ? '#4e2a1e' : 'none'}
                          />
                        </button>
                      </div>

                      <Link href={`/shop/${product.id}`} className={styles.popularTitle}>
                        {product.name}
                      </Link>
                      <p className={styles.popularCategory}>
                        {categoryNameById.get(product.categoryId) ?? 'Letterbox Flowers'}
                      </p>

                      <div className={styles.popularFooter}>
                        <span className={styles.popularPrice}>
                          {formatCurrency(product.price)}
                        </span>
                        <Link href={`/shop/${product.id}`} className={styles.sendBtn}>
                          Send
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* 6. Blog Preview */}
        <section className={styles.blogSection}>
          <div className={styles.blogBottomDecor} aria-hidden="true">
            <Image
              src={ASSETS.textures.kraftBg.image}
              alt=""
              className={styles.blogBottomTexture}
            />
          </div>

          <div className={`container ${styles.blogContainer}`}>
            <div className={styles.blogHeader}>
              <h2 className={styles.sectionTitleLeftBold}>Blog</h2>
              <p className={styles.blogIntro}>
                Temukan tips merawat bunga potong segar, inspirasi padu padan warna
                wrapping, dan cerita di balik setiap buket Raw Flower.
              </p>
              <Link href="/blog" className={styles.ctaBtn}>
                <span>More Blog</span>
                <ArrowRight size={14} />
              </Link>
            </div>

            {featuredBlog && (
              <Link
                href={`/blog/${featuredBlog.slug}`}
                className={styles.featuredBlogCard}
              >
                <img
                  src={getOptimizedImageUrl(featuredBlog.imageUrl, { width: 1200 })}
                  alt={featuredBlog.title}
                  className={styles.blogPhoto}
                />
                <div className={styles.blogOverlay}>
                  <div>
                    <p className={styles.blogMetaDate}>
                      Blog | {formatDate(featuredBlog.createdAt)}
                    </p>
                    <h3 className={styles.featuredBlogTitle}>
                      {featuredBlog.title}
                    </h3>
                  </div>

                  <div className={styles.featuredBlogBottom}>
                    <p className={styles.featuredBlogExcerpt}>
                      {featuredBlog.excerpt}
                    </p>
                    <span className={styles.readBlogLightBtn}>
                      <span>Read Blog</span>
                      <ArrowRight size={13} />
                    </span>
                  </div>
                </div>
              </Link>
            )}

            <div className={styles.blogSubGrid}>
              {secondaryBlogs.map((article) => (
                <Link
                  key={article.id}
                  href={`/blog/${article.slug}`}
                  className={styles.subBlogCard}
                >
                  <img
                    src={getOptimizedImageUrl(article.imageUrl, { width: 700 })}
                    alt={article.title}
                    className={styles.blogPhoto}
                  />
                  <div className={styles.subBlogOverlay}>
                    <div>
                      <p className={styles.blogMetaDate}>
                        Blog | {formatDate(article.createdAt)}
                      </p>
                      <h3 className={styles.subBlogTitle}>{article.title}</h3>
                    </div>
                    <span className={styles.readBlogDarkBtn}>
                      <span>Read Blog</span>
                      <ArrowRight size={12} />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 7. Testimonials */}
        <section className={styles.testimonialSection}>
          <Image
            src={ASSETS.textures.parchmentBg.image}
            alt={ASSETS.textures.parchmentBg.alt}
            className={styles.parchmentLayer}
          />
          <Image
            src={ASSETS.landing.testimonialFloralLeft.image}
            alt={ASSETS.landing.testimonialFloralLeft.alt}
            className={styles.floralCornerLeft}
          />
          <Image
            src={ASSETS.landing.testimonialFloralRight.image}
            alt={ASSETS.landing.testimonialFloralRight.alt}
            className={styles.floralCornerRight}
          />

          <div className="container" style={{ position: 'relative', zIndex: 2 }}>
            <h2 className={styles.sectionCenterHeading}>
              Hear From Our
              <br />
              Happy <span className={styles.customerBold}>Customer</span>
            </h2>

            <div className={styles.testimonialGrid}>
              {LANDING_TESTIMONIALS.map((item) => {
                const bgCard = ASSETS.landing.testimonialCards[item.variant];
                return (
                  <article
                    key={item.id}
                    className={styles.testimonialCard}
                    style={{ transform: `rotate(${item.tiltDeg}deg)` }}
                  >
                    <Image
                      src={bgCard.image}
                      alt={bgCard.alt}
                      className={styles.testimonialCardBg}
                    />
                    <div className={styles.testimonialCardBody}>
                      <p className={styles.testimonialQuote}>{item.quote}</p>
                      <p className={styles.testimonialAuthor}>{item.author}</p>
                      <p className={styles.testimonialRole}>{item.role}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* 8. Contact Section */}
        <ContactSection />
      </main>
    </StorefrontShell>
  );
}
