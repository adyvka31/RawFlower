'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { CSSProperties } from 'react';
import { ArrowRight, Heart } from 'lucide-react';
import { ASSETS } from '@/config/assets';
import { useAuth } from '@/context/AuthContext';
import { useWishlist } from '@/context/WishlistContext';
import { LANDING_TESTIMONIALS } from '@/data/testimonials';
import { formatCurrency, formatDate } from '@/lib/format';
import { getOptimizedImageUrl } from '@/lib/storage';
import type { Blog, Category, Product, Testimonial } from '@/models';
import { PushPin3DIcon } from '@/views/components/PushPin3DIcon';
import { ScrollReveal } from '@/views/components/ScrollReveal';
import { StorefrontShell } from '@/views/components/StoreShell';
import { ContactSection } from './ContactSection';
import { PackageCarousel } from './PackageCarousel';
import styles from './LandingView.module.css';

interface LandingViewProps {
  categories: Category[];
  popularProducts: Product[];
  blogs: Blog[];
  testimonials?: Testimonial[];
}

export function LandingView({
  categories,
  popularProducts,
  blogs,
  testimonials,
}: LandingViewProps) {
  const router = useRouter();
  const { user } = useAuth();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const handleToggleWishlist = (productId: string) => {
    if (!user) {
      router.push('/auth/signin');
      return;
    }
    toggleWishlist(productId);
  };

  const categoryNameById = new Map(categories.map((c) => [c.id, c.name]));

  const featuredBlog = blogs[0];
  const secondaryBlogs = blogs.slice(1, 4);

  return (
    <StorefrontShell>
      <main id="main-content">
        {/* 1. Hero Section */}
        <section className={styles.heroSection}>
          <Image
            src={ASSETS.landing.heroRedBouquet.image}
            alt={ASSETS.landing.heroRedBouquet.alt}
            className={styles.heroFlowerLeft}
            sizes="(max-width: 600px) 108px, 23vw"
            loading="eager"
            fetchPriority="low"
          />
          <Image
            src={ASSETS.landing.heroWhiteBouquet.image}
            alt={ASSETS.landing.heroWhiteBouquet.alt}
            className={styles.heroFlowerRight}
            sizes="(max-width: 600px) 108px, 23vw"
            loading="eager"
            fetchPriority="low"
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
                fetchPriority="high"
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
          {(categories.length >= 3
            ? categories.slice(0, 3)
            : [
                { id: 'cat-fresh-flower', name: 'Fresh Flower' },
                { id: 'cat-dummy-flower', name: 'Dummy Flower' },
                { id: 'cat-snack-bouquet', name: 'Snack Bouquet' },
              ]
          ).map((cat, idx) => (
            <Link
              key={cat.id}
              href={`/shop?category=${encodeURIComponent(cat.id)}`}
              className={styles.categoryStripItem}
            >
              <ScrollReveal staggerIndex={idx}>{cat.name}</ScrollReveal>
            </Link>
          ))}
          <Link href="/custom-bouquet" className={styles.categoryStripItem}>
            <ScrollReveal staggerIndex={3}>Custom Bouquet</ScrollReveal>
          </Link>
        </section>

        {/* 3. About Us Split */}
        <section id="about" className={styles.aboutSection}>
          <ScrollReveal staggerIndex={0} className={styles.revealFullHeight}>
            <div className={styles.aboutImageWrap}>
              <Image
                src={ASSETS.landing.aboutStudio.image}
                alt={ASSETS.landing.aboutStudio.alt}
                className={styles.aboutImage}
                sizes="(max-width: 960px) 100vw, 50vw"
                placeholder="blur"
              />
            </div>
          </ScrollReveal>
          <ScrollReveal staggerIndex={1} className={styles.aboutContent}>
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
              Rooted in local creativity, RawFlower aims to make beautiful blooms
              accessible for everyone, from close friends to distant hearts. We
              believe flowers hold stories, and we’re here to help you tell yours.
            </p>
            <a href="#contact" className={styles.ctaBtn}>
              <span>Contact Us</span>
              <ArrowRight size={14} />
            </a>
          </ScrollReveal>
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
            <PackageCarousel categories={categories} />
          </div>
        </section>

        {/* 5. Popular Selection */}
        <section className={styles.popularSection}>
          <div className="container">
            <ScrollReveal staggerIndex={0}>
              <div className={styles.sectionTopBar}>
                <h2 className={styles.sectionTitleLeft}>
                  a <span className={styles.popularBold}>Popular</span> selection
                </h2>
                <Link href="/shop" className={styles.ctaBtn}>
                  <span>See All Product</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </ScrollReveal>

            <div className={styles.popularGrid}>
              {popularProducts.map((product, idx) => {
                const wishlisted = isWishlisted(product.id);
                return (
                  <ScrollReveal
                    key={product.id}
                    staggerIndex={idx}
                    className={styles.revealFullHeight}
                  >
                    <article className={styles.popularCard}>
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
                              width={700}
                              height={665}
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
                            onClick={() => handleToggleWishlist(product.id)}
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
                  </ScrollReveal>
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
            <ScrollReveal staggerIndex={0}>
              <div className={styles.blogHeader}>
                <h2 className={styles.sectionTitleLeftBold}>Blog</h2>
                <p className={styles.blogIntro}>
                  Temukan tips merawat bunga potong segar, inspirasi padu padan warna
                  wrapping, dan cerita di balik setiap buket RawFlower.
                </p>
                <Link href="/blog" className={styles.ctaBtn}>
                  <span>More Blog</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </ScrollReveal>

            {featuredBlog && (
              <ScrollReveal staggerIndex={0}>
                <Link
                  href={`/blog/${featuredBlog.slug}`}
                  className={styles.featuredBlogCard}
                >
                  <img
                    src={getOptimizedImageUrl(featuredBlog.imageUrl, { width: 1200 })}
                    alt={featuredBlog.title}
                    width={1200}
                    height={490}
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
                      <span data-pos-btn className={styles.readBlogLightBtn}>
                        <span>Read Blog</span>
                        <ArrowRight size={13} />
                      </span>
                    </div>
                  </div>
                </Link>
              </ScrollReveal>
            )}

            <div className={styles.blogSubGrid}>
              {secondaryBlogs.map((article, idx) => (
                <ScrollReveal key={article.id} staggerIndex={idx}>
                  <Link
                    href={`/blog/${article.slug}`}
                    className={styles.subBlogCard}
                  >
                    <img
                      src={getOptimizedImageUrl(article.imageUrl, { width: 700 })}
                      alt={article.title}
                      width={700}
                      height={460}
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
                      <span data-pos-btn className={styles.readBlogDarkBtn}>
                        <span>Read Blog</span>
                        <ArrowRight size={12} />
                      </span>
                    </div>
                  </Link>
                </ScrollReveal>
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
            <ScrollReveal staggerIndex={0}>
              <h2 className={styles.sectionCenterHeading}>
                Hear From Our
                <br />
                Happy <span className={styles.customerBold}>Customer</span>
              </h2>
            </ScrollReveal>

            <div className={styles.testimonialGrid}>
              {(testimonials && testimonials.length > 0
                ? testimonials
                : LANDING_TESTIMONIALS
              ).map((item, idx) => {
                const variantIndex =
                  item.variant === 0 || item.variant === 1 || item.variant === 2
                    ? item.variant
                    : ((idx % 3) as 0 | 1 | 2);
                const bgCard = ASSETS.landing.testimonialCards[variantIndex];
                const isPinLeft = item.tiltDeg >= 0;
                return (
                  <ScrollReveal
                    key={item.id}
                    staggerIndex={idx % 3}
                    className={styles.revealFullHeight}
                  >
                    <div className={styles.testimonialCardWrap}>
                      <span
                        className={`${styles.testimonialPin} ${
                          isPinLeft
                            ? styles.testimonialPinLeft
                            : styles.testimonialPinRight
                        }`}
                        aria-hidden="true"
                      >
                        <PushPin3DIcon
                          id={item.id}
                          className={styles.testimonialPinSvg}
                        />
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
                  </ScrollReveal>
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
