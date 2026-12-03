'use client';

import Image from 'next/image';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { ArrowRight, Heart } from 'lucide-react';
import { ASSETS } from '@/config/assets';
import { useWishlist } from '@/context/WishlistContext';
import { LANDING_TESTIMONIALS } from '@/data/testimonials';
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

function PushPin3DIcon({ id }: { id: string }) {
  const headId = `pin-head-${id}`;
  const bodyId = `pin-body-${id}`;
  const needleId = `pin-needle-${id}`;

  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={styles.testimonialPinSvg}
    >
      <defs>
        <radialGradient
          id={headId}
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(10.5 7.5) rotate(48) scale(13)"
        >
          <stop offset="0%" stopColor="#fff3cf" />
          <stop offset="32%" stopColor="#ecc064" />
          <stop offset="76%" stopColor="#b57128" />
          <stop offset="100%" stopColor="#633317" />
        </radialGradient>
        <linearGradient
          id={bodyId}
          x1="8"
          y1="10"
          x2="21"
          y2="23"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#f4cb77" />
          <stop offset="55%" stopColor="#a86224" />
          <stop offset="100%" stopColor="#4c2514" />
        </linearGradient>
        <linearGradient
          id={needleId}
          x1="16"
          y1="20"
          x2="25"
          y2="31"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#e8e2dc" />
          <stop offset="55%" stopColor="#9c9089" />
          <stop offset="100%" stopColor="#4e4139" />
        </linearGradient>
      </defs>

      {/* Faint pinhole impression on the card */}
      <ellipse
        cx="23.5"
        cy="30.2"
        rx="2.6"
        ry="1.15"
        fill="rgba(42, 24, 16, 0.34)"
      />

      {/* Metallic steel needle piercing card */}
      <path
        d="M17.2 21.5L23.5 30.1L19.1 20.1L17.2 21.5Z"
        fill={`url(#${needleId})`}
      />

      {/* Lower 3D flared collar/skirt */}
      <ellipse
        cx="16.4"
        cy="19"
        rx="6.8"
        ry="3.1"
        transform="rotate(-38 16.4 19)"
        fill={`url(#${bodyId})`}
      />

      {/* Sculpted hourglass stem connecting head and collar */}
      <path
        d="M10.4 13.8C12 15.8 12.8 16.6 13.6 18.6L19.1 14.3C17.1 13.3 16.4 12.4 14.8 10.3L10.4 13.8Z"
        fill={`url(#${bodyId})`}
      />

      {/* 3D domed cap underside rim + top gloss */}
      <ellipse
        cx="11.6"
        cy="10.8"
        rx="7.4"
        ry="4.8"
        transform="rotate(-38 11.6 10.8)"
        fill="#5b2d18"
      />
      <ellipse
        cx="11"
        cy="10.1"
        rx="7.2"
        ry="4.5"
        transform="rotate(-38 11 10.1)"
        fill={`url(#${headId})`}
      />

      {/* Specular gloss reflection */}
      <ellipse
        cx="9.1"
        cy="8.3"
        rx="2.9"
        ry="1.15"
        transform="rotate(-38 9.1 8.3)"
        fill="rgba(255, 255, 255, 0.65)"
      />
    </svg>
  );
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
            sizes="(max-width: 600px) 108px, 23vw"
            priority
          />
          <Image
            src={ASSETS.landing.heroWhiteBouquet.image}
            alt={ASSETS.landing.heroWhiteBouquet.alt}
            className={styles.heroFlowerRight}
            sizes="(max-width: 600px) 108px, 23vw"
            priority
          />

          <div className={`container ${styles.heroContainer}`}>
            <div className={styles.heroHeader}>
              <h1 className={styles.heroTitle}>
                A <strong className={styles.heroTitleStrong}>bloom</strong> for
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
                sizes="(max-width: 640px) 94vw, (max-width: 1200px) 92vw, 1152px"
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
            sizes="100vw"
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
              sizes="(max-width: 960px) 100vw, 50vw"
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
            sizes="100vw"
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
                      sizes="(max-width: 960px) 92vw, 360px"
                    />
                    <div className={styles.popularCardContent}>
                      <div className={styles.popularPhotoWrap}>
                        <Link
                          href={`/shop/${product.id}`}
                          className={styles.popularPhotoLink}
                        >
                          <img
                            src={getOptimizedImageUrl(
                              product.images[0] || '/logo.webp',
                              { width: 700 }
                            )}
                            alt={product.name}
                            loading="lazy"
                            decoding="async"
                            className={styles.popularPhoto}
                          />
                        </Link>
                        <button
                          type="button"
                          className={`${styles.heartOverlayBtn} ${
                            wishlisted ? styles.heartOverlayBtnActive : ''
                          }`}
                          aria-label={`Simpan ${product.name} ke wishlist`}
                          aria-pressed={wishlisted}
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
              sizes="100vw"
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
                  loading="lazy"
                  decoding="async"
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
                    loading="lazy"
                    decoding="async"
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
            sizes="100vw"
          />
          <Image
            src={ASSETS.landing.testimonialFloralLeft.image}
            alt={ASSETS.landing.testimonialFloralLeft.alt}
            className={styles.floralCornerLeft}
            sizes="(max-width: 600px) 110px, 20vw"
          />
          <Image
            src={ASSETS.landing.testimonialFloralRight.image}
            alt={ASSETS.landing.testimonialFloralRight.alt}
            className={styles.floralCornerRight}
            sizes="(max-width: 600px) 110px, 20vw"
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
                const isPinLeft = item.tiltDeg >= 0;
                return (
                  <div key={item.id} className={styles.testimonialCardWrap}>
                    <span
                      className={`${styles.testimonialPin} ${
                        isPinLeft
                          ? styles.testimonialPinLeft
                          : styles.testimonialPinRight
                      }`}
                      aria-hidden="true"
                    >
                      <PushPin3DIcon id={item.id} />
                    </span>
                    <article
                      className={`${styles.testimonialCard} ${
                        isPinLeft
                          ? styles.testimonialCardPinLeft
                          : styles.testimonialCardPinRight
                      }`}
                      style={{ '--card-tilt': `${item.tiltDeg}deg` } as CSSProperties}
                    >
                      <Image
                        src={bgCard.image}
                        alt={bgCard.alt}
                        className={styles.testimonialCardBg}
                        sizes="(max-width: 960px) 92vw, 360px"
                      />
                      <div className={styles.testimonialCardBody}>
                        <p className={styles.testimonialQuote}>{item.quote}</p>
                        <p className={styles.testimonialAuthor}>{item.author}</p>
                        <p className={styles.testimonialRole}>{item.role}</p>
                      </div>
                    </article>
                  </div>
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
