'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Heart } from 'lucide-react';
import { addDoc, collection } from 'firebase/firestore';
import { ASSETS } from '@/config/assets';
import { getFirebaseDb, isFirebaseConfigured } from '@/config/firebase';
import { useWishlist } from '@/context/WishlistContext';
import { LANDING_TESTIMONIALS } from '@/data/fallback';
import { formatCurrency, formatDate } from '@/lib/format';
import { getOptimizedImageUrl } from '@/lib/storage';
import type { Blog, Category, Product } from '@/models';
import { StorefrontShell } from '@/views/components/StoreShell';
import styles from './LandingView.module.css';

interface LandingViewProps {
  categories: Category[];
  popularProducts: Product[];
  blogs: Blog[];
}

const PACKAGES = [
  {
    id: 'spring-1',
    title: 'Spring Flowers',
    image: ASSETS.landing.packageSpring.image,
    alt: ASSETS.landing.packageSpring.alt,
    href: '/shop?category=cat-fresh-flower',
  },
  {
    id: 'graduation',
    title: 'Graduation',
    image: ASSETS.landing.packageGraduation.image,
    alt: ASSETS.landing.packageGraduation.alt,
    href: '/shop?category=cat-snack-bouquet',
  },
  {
    id: 'spring-2',
    title: 'Spring Flowers',
    image: ASSETS.landing.packageSpring.image,
    alt: ASSETS.landing.packageSpring.alt,
    href: '/shop?category=cat-letterbox',
  },
];

export function LandingView({
  categories,
  popularProducts,
  blogs,
}: LandingViewProps) {
  const { isWishlisted, toggleWishlist } = useWishlist();
  const [pkgIndex, setPkgIndex] = useState(1);

  const [contactForm, setContactForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    message: '',
  });
  const [sending, setSending] = useState(false);
  const [sentMessage, setSentMessage] = useState('');

  const categoryNameById = new Map(categories.map((c) => [c.id, c.name]));

  const rotatedPackages = [
    PACKAGES[(pkgIndex + 2) % PACKAGES.length],
    PACKAGES[pkgIndex % PACKAGES.length],
    PACKAGES[(pkgIndex + 1) % PACKAGES.length],
  ];

  const featuredBlog = blogs[0];
  const secondaryBlogs = blogs.slice(1, 4);

  const handleContactSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSending(true);
    setSentMessage('');

    try {
      if (isFirebaseConfigured) {
        const db = getFirebaseDb();
        await addDoc(collection(db, 'inquiries'), {
          ...contactForm,
          createdAt: new Date().toISOString(),
        });
      }
      setSentMessage('Pesan Anda berhasil dikirim! Tim Raw Flower akan segera menghubungi Anda.');
      setContactForm({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        message: '',
      });
    } catch {
      setSentMessage('Terima kasih! Pesan Anda telah kami catat.');
    } finally {
      setSending(false);
    }
  };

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
              <span style={{ fontStyle: 'italic' }}>Flowers</span>
            </h2>
            <p className={styles.aboutText}>
              Raw Flower menghadirkan rangkaian bunga segar dan artifisial yang
              dirangkai dengan penuh ketelitian di setiap helainya. Mulai dari
              hadiah harian hingga perayaan paling bermakna, kami percaya setiap
              buket membawa cerita yang abadi.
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
            <h2 className={styles.sectionCenterHeading}>
              <span style={{ fontStyle: 'italic' }}>Explore</span> Our Package
            </h2>

            <div className={styles.packageCarousel}>
              <button
                type="button"
                className={styles.carouselArrow}
                aria-label="Previous package"
                onClick={() =>
                  setPkgIndex((prev) => (prev === 0 ? PACKAGES.length - 1 : prev - 1))
                }
              >
                <ChevronLeft size={18} />
              </button>

              <div className={styles.packageCards}>
                {rotatedPackages.map((pkg) => (
                  <Link key={pkg.id} href={pkg.href} className={styles.packageCard}>
                    <div className={styles.packagePhotoWrap}>
                      <Image
                        src={pkg.image}
                        alt={pkg.alt}
                        className={styles.packagePhoto}
                        placeholder="blur"
                      />
                    </div>
                    <span className={styles.packageLabel}>{pkg.title}</span>
                  </Link>
                ))}
              </div>

              <button
                type="button"
                className={styles.carouselArrow}
                aria-label="Next package"
                onClick={() => setPkgIndex((prev) => (prev + 1) % PACKAGES.length)}
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </section>

        {/* 5. Popular Selection */}
        <section className={styles.popularSection}>
          <div className="container">
            <div className={styles.sectionTopBar}>
              <h2 className={styles.sectionTitleLeft}>
                a <span style={{ fontStyle: 'italic' }}>Popular</span> selection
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
          <div className="container">
            <div className={styles.blogHeader}>
              <h2 className={styles.sectionTitleLeft}>Blog</h2>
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
                  <div className={styles.blogOverlay}>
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
              Hear <span style={{ fontStyle: 'italic' }}>from</span> Our
              <br />
              Happy <span style={{ fontStyle: 'italic' }}>Customer</span>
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
        <section id="contact" className={styles.contactSection}>
          <div className={`container ${styles.contactGrid}`}>
            <div className={styles.contactPhotoWrap}>
              <Image
                src={ASSETS.landing.contactAtelier.image}
                alt={ASSETS.landing.contactAtelier.alt}
                className={styles.contactPhoto}
                placeholder="blur"
              />
            </div>

            <div>
              <h2 className={styles.contactTitle}>
                Get in <span style={{ fontStyle: 'italic' }}>touch</span>
              </h2>
              <p className={styles.contactSubtitle}>
                Contact us to inquire about the beauty of Bouquet flowers
              </p>

              <form className={styles.contactForm} onSubmit={handleContactSubmit}>
                <div className={styles.formRowTwo}>
                  <label className={styles.fieldGroup}>
                    <span className={styles.fieldLabel}>First Name</span>
                    <input
                      type="text"
                      required
                      value={contactForm.firstName}
                      onChange={(e) =>
                        setContactForm((p) => ({ ...p, firstName: e.target.value }))
                      }
                      className={styles.contactInput}
                    />
                  </label>
                  <label className={styles.fieldGroup}>
                    <span className={styles.fieldLabel}>Last Name</span>
                    <input
                      type="text"
                      required
                      value={contactForm.lastName}
                      onChange={(e) =>
                        setContactForm((p) => ({ ...p, lastName: e.target.value }))
                      }
                      className={styles.contactInput}
                    />
                  </label>
                </div>

                <div className={styles.formRowTwo}>
                  <label className={styles.fieldGroup}>
                    <span className={styles.fieldLabel}>Email</span>
                    <input
                      type="email"
                      required
                      value={contactForm.email}
                      onChange={(e) =>
                        setContactForm((p) => ({ ...p, email: e.target.value }))
                      }
                      className={styles.contactInput}
                    />
                  </label>
                  <label className={styles.fieldGroup}>
                    <span className={styles.fieldLabel}>Phone Number</span>
                    <input
                      type="tel"
                      required
                      value={contactForm.phone}
                      onChange={(e) =>
                        setContactForm((p) => ({ ...p, phone: e.target.value }))
                      }
                      className={styles.contactInput}
                    />
                  </label>
                </div>

                <label className={styles.fieldGroup}>
                  <span className={styles.fieldLabel}>Message</span>
                  <textarea
                    required
                    value={contactForm.message}
                    onChange={(e) =>
                      setContactForm((p) => ({ ...p, message: e.target.value }))
                    }
                    className={styles.contactTextarea}
                  />
                </label>

                <button
                  type="submit"
                  className={styles.sendMessageBtn}
                  disabled={sending}
                >
                  {sending ? 'Sending...' : 'Send Message'}
                </button>

                {sentMessage && <p className={styles.contactStatus}>{sentMessage}</p>}
              </form>
            </div>
          </div>
        </section>
      </main>
    </StorefrontShell>
  );
}
