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

function BottomBotanicalSpray({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 220 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Back eucalyptus & sage foliage branches */}
      <path
        d="M28 220 C36 168 58 118 92 64"
        stroke="#4f4934"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <ellipse
        cx="46"
        cy="170"
        rx="16"
        ry="7"
        transform="rotate(-48 46 170)"
        fill="#7f855b"
      />
      <ellipse
        cx="32"
        cy="138"
        rx="14"
        ry="6.5"
        transform="rotate(24 32 138)"
        fill="#6b724a"
      />
      <ellipse
        cx="64"
        cy="132"
        rx="15"
        ry="6.5"
        transform="rotate(-52 64 132)"
        fill="#8e9469"
      />
      <ellipse
        cx="54"
        cy="98"
        rx="13"
        ry="5.8"
        transform="rotate(22 54 98)"
        fill="#757c53"
      />
      <ellipse
        cx="84"
        cy="94"
        rx="14"
        ry="6"
        transform="rotate(-48 84 94)"
        fill="#959b70"
      />

      {/* Mid arched wildflower stem + blush rosebud & daisy */}
      <path
        d="M52 220 C68 175 104 138 148 106"
        stroke="#5b3b29"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <ellipse
        cx="88"
        cy="174"
        rx="13"
        ry="5.2"
        transform="rotate(-24 88 174)"
        fill="#6d744b"
      />
      <ellipse
        cx="116"
        cy="144"
        rx="12"
        ry="4.8"
        transform="rotate(-32 116 144)"
        fill="#868d63"
      />

      {/* Layered terracotta-blush blossom on branch tip */}
      <g transform="translate(94 58)">
        <ellipse
          cx="-8"
          cy="-2"
          rx="11"
          ry="8"
          transform="rotate(-28 -8 -2)"
          fill="#d99a86"
        />
        <ellipse
          cx="9"
          cy="-4"
          rx="11"
          ry="8"
          transform="rotate(24 9 -4)"
          fill="#e6b09f"
        />
        <ellipse
          cx="0"
          cy="-10"
          rx="9.5"
          ry="8.5"
          fill="#f0c7b8"
        />
        <circle cx="0" cy="-2" r="5" fill="#7d3b27" />
        <circle cx="0" cy="-2" r="2.2" fill="#e8ba62" />
      </g>

      {/* Cream chamomile cluster at arched tip */}
      <g transform="translate(152 103)">
        <ellipse cx="-10" cy="0" rx="9" ry="4.4" fill="#fdf6e9" stroke="#bfa88b" strokeWidth="0.6" />
        <ellipse cx="10" cy="0" rx="9" ry="4.4" fill="#fdf6e9" stroke="#bfa88b" strokeWidth="0.6" />
        <ellipse cx="0" cy="-10" rx="4.4" ry="9" fill="#fdf6e9" stroke="#bfa88b" strokeWidth="0.6" />
        <ellipse cx="0" cy="10" rx="4.4" ry="9" fill="#fdf6e9" stroke="#bfa88b" strokeWidth="0.6" />
        <ellipse cx="-7" cy="-7" rx="8" ry="4" transform="rotate(45 -7 -7)" fill="#f6e7cc" />
        <ellipse cx="7" cy="-7" rx="8" ry="4" transform="rotate(-45 7 -7)" fill="#f6e7cc" />
        <circle cx="0" cy="0" r="5.5" fill="#e7b14b" />
        <circle cx="-1.5" cy="-1.5" r="1.8" fill="#fbe2a8" />
      </g>

      {/* Foreground golden buttercup stem from corner base */}
      <path
        d="M14 220 C18 188 26 164 40 144"
        stroke="#5b3b29"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <g transform="translate(42 142)">
        <circle cx="-6" cy="2" r="7" fill="#e7b14b" />
        <circle cx="6" cy="2" r="7" fill="#efd086" />
        <circle cx="0" cy="-6" r="7.5" fill="#f4dc9e" />
        <circle cx="0" cy="0" r="4.2" fill="#5e3222" />
      </g>

      {/* Delicate dried meadow sprig reaching inward */}
      <path
        d="M84 220 C106 198 136 184 176 178"
        stroke="#6a523e"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="144" cy="184" r="3.4" fill="#dfc496" />
      <circle cx="158" cy="176" r="3.2" fill="#e7b14b" />
      <circle cx="176" cy="178" r="3.8" fill="#d99a86" />
    </svg>
  );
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

          {/* Planted bottom botanical border framing hero base */}
          <div className={styles.heroBottomGarden} aria-hidden="true">
            <BottomBotanicalSpray className={styles.heroBottomSproutLeft} />
            <Image
              src={ASSETS.landing.heroPetals[1].image}
              alt=""
              className={styles.heroBottomBloomLeftPrimary}
              sizes="(max-width: 600px) 44px, 7vw"
            />
            <Image
              src={ASSETS.landing.heroPetals[0].image}
              alt=""
              className={styles.heroBottomBloomLeftSecondary}
              sizes="(max-width: 600px) 38px, 6vw"
            />

            <BottomBotanicalSpray className={styles.heroBottomSproutRight} />
            <Image
              src={ASSETS.landing.heroPetals[0].image}
              alt=""
              className={styles.heroBottomBloomRightPrimary}
              sizes="(max-width: 600px) 44px, 7vw"
            />
            <Image
              src={ASSETS.landing.heroPetals[1].image}
              alt=""
              className={styles.heroBottomBloomRightSecondary}
              sizes="(max-width: 600px) 38px, 6vw"
            />

            <svg
              viewBox="0 0 1440 96"
              preserveAspectRatio="none"
              className={styles.heroBottomStemsSvg}
            >
              {/* Left subtle rooted wildflower stems & leaves */}
              <path
                d="M170 96 C174 68 188 52 204 38"
                stroke="#5b4133"
                strokeWidth="1.6"
                strokeLinecap="round"
                fill="none"
              />
              <ellipse
                cx="183"
                cy="70"
                rx="9"
                ry="4"
                transform="rotate(-38 183 70)"
                fill="#7d7c58"
                opacity="0.82"
              />
              <ellipse
                cx="196"
                cy="55"
                rx="8"
                ry="3.6"
                transform="rotate(24 196 55)"
                fill="#6c6d49"
                opacity="0.78"
              />
              <circle cx="206" cy="36" r="6" fill="#e8ba62" opacity="0.92" />
              <circle cx="206" cy="36" r="2.4" fill="#6b3d24" />

              <path
                d="M280 96 C276 76 266 64 256 54"
                stroke="#5b4133"
                strokeWidth="1.4"
                strokeLinecap="round"
                fill="none"
              />
              <ellipse
                cx="270"
                cy="76"
                rx="8"
                ry="3.4"
                transform="rotate(28 270 76)"
                fill="#888660"
                opacity="0.78"
              />
              <circle cx="254" cy="52" r="4.8" fill="#dfb09c" opacity="0.92" />
              <circle cx="254" cy="52" r="2" fill="#5e3222" />

              {/* Center subtle leaves & buds peeking along bottom seam */}
              <path
                d="M520 96 C524 80 532 70 544 64"
                stroke="#5b4133"
                strokeWidth="1.3"
                strokeLinecap="round"
                fill="none"
              />
              <ellipse
                cx="530"
                cy="80"
                rx="8"
                ry="3.2"
                transform="rotate(-30 530 80)"
                fill="#7d7c58"
                opacity="0.75"
              />
              <circle cx="546" cy="63" r="4.2" fill="#efd193" opacity="0.9" />

              <path
                d="M915 96 C911 80 902 70 890 64"
                stroke="#5b4133"
                strokeWidth="1.3"
                strokeLinecap="round"
                fill="none"
              />
              <ellipse
                cx="904"
                cy="80"
                rx="8"
                ry="3.2"
                transform="rotate(30 904 80)"
                fill="#7d7c58"
                opacity="0.75"
              />
              <circle cx="888" cy="63" r="4.2" fill="#dfb09c" opacity="0.9" />

              {/* Right subtle rooted wildflower stems & leaves */}
              <path
                d="M1160 96 C1164 76 1174 64 1184 54"
                stroke="#5b4133"
                strokeWidth="1.4"
                strokeLinecap="round"
                fill="none"
              />
              <ellipse
                cx="1170"
                cy="76"
                rx="8"
                ry="3.4"
                transform="rotate(-28 1170 76)"
                fill="#888660"
                opacity="0.78"
              />
              <circle cx="1186" cy="52" r="4.8" fill="#e8ba62" opacity="0.92" />
              <circle cx="1186" cy="52" r="2" fill="#5e3222" />

              <path
                d="M1270 96 C1266 68 1252 52 1236 38"
                stroke="#5b4133"
                strokeWidth="1.6"
                strokeLinecap="round"
                fill="none"
              />
              <ellipse
                cx="1257"
                cy="70"
                rx="9"
                ry="4"
                transform="rotate(38 1257 70)"
                fill="#7d7c58"
                opacity="0.82"
              />
              <ellipse
                cx="1244"
                cy="55"
                rx="8"
                ry="3.6"
                transform="rotate(-24 1244 55)"
                fill="#6c6d49"
                opacity="0.78"
              />
              <circle cx="1234" cy="36" r="6" fill="#dfb09c" opacity="0.92" />
              <circle cx="1234" cy="36" r="2.4" fill="#6b3d24" />
            </svg>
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
              {popularProducts.slice(0, 3).map((product, idx) => {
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
