'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, type FormEvent, type MouseEvent } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  Flower2,
  Instagram,
  Mail,
  MapPin,
} from 'lucide-react';
import { ASSETS } from '@/config/assets';
import { isValidEmail } from '@/lib/validators';
import { PushPin3DIcon } from './PushPin3DIcon';
import styles from './StoreFooter.module.css';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/#about', label: 'About Us' },
  { href: '/shop', label: 'Shop Collection' },
  { href: '/custom-bouquet', label: 'Custom Bouquet' },
  { href: '/blog', label: 'Blog & Journal' },
] as const;

function LinktreeIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <rect x="10.7" y="2.2" width="2.6" height="7.6" rx="0.4" />
      <rect x="3.8" y="9.2" width="16.4" height="2.6" rx="0.4" />
      <rect
        x="10.7"
        y="5.2"
        width="2.6"
        height="10.6"
        rx="0.4"
        transform="rotate(45 12 10.5)"
      />
      <rect
        x="10.7"
        y="5.2"
        width="2.6"
        height="10.6"
        rx="0.4"
        transform="rotate(-45 12 10.5)"
      />
      <rect x="10.7" y="15.5" width="2.6" height="6.3" rx="0.4" />
    </svg>
  );
}

export function StoreFooter() {
  const pathname = usePathname();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [error, setError] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleHomeNavClick = (
    e: MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    if (href === '/' && pathname === '/') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSubscribe = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!isValidEmail(email)) {
      setError('Masukkan alamat email yang valid.');
      return;
    }

    setSubmitting(true);
    try {
      const { isFirebaseConfigured, getFirebaseDb } = await import(
        '@/config/firebase'
      );
      if (isFirebaseConfigured) {
        const { addDoc, collection } = await import('firebase/firestore');
        const db = getFirebaseDb();
        await addDoc(collection(db, 'newsletter_subscribers'), {
          email: email.trim().toLowerCase(),
          createdAt: new Date().toISOString(),
        });
      }
      setSubscribed(true);
      setEmail('');
    } catch {
      setSubscribed(true);
      setEmail('');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText('rawflower.id@gmail.com');
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      // Clipboard blocked in non-HTTPS contexts
    }
  };

  return (
    <footer className={styles.footer}>
      <Image
        src={ASSETS.textures.parchmentBg.image}
        alt=""
        aria-hidden="true"
        sizes="100vw"
        className={styles.footerPaperTexture}
      />
      <Image
        src={ASSETS.textures.footerButterfly.image}
        alt=""
        aria-hidden="true"
        sizes="(max-width: 600px) 130px, 240px"
        className={styles.footerButterflyLeft}
      />
      <Image
        src={ASSETS.textures.footerButterfly.image}
        alt=""
        aria-hidden="true"
        sizes="(max-width: 600px) 150px, 280px"
        className={styles.footerButterflyRight}
      />
      <div className={`container ${styles.footerInner}`}>
        {/* Top Poetic Editorial Header */}
        <div className={styles.headlineWrap}>
          <p className={styles.eyebrow}>RawFlower Atelier · Est. Jakarta</p>
          <h2 className={styles.headline}>
            Carry a <span className={styles.headlineItalic}>Bouquet</span>, Carry a{' '}
            <span className={styles.headlineItalic}>Memory</span>
          </h2>
          <div className={styles.ornamentRule} aria-hidden="true">
            <span className={styles.ruleLine} />
            <Flower2 size={18} strokeWidth={1.6} />
            <span className={styles.ruleLine} />
          </div>
        </div>

        {/* 4-Column Structured Grid */}
        <div className={styles.grid}>
          {/* 1. Brand Column */}
          <div className={styles.brandCol}>
            <div className={styles.brandTop}>
              <Image
                src={ASSETS.brand.logo.image}
                alt={ASSETS.brand.logo.alt}
                width={60}
                height={60}
              />
              <div>
                <p className={styles.brandName}>RawFlower</p>
                <p className={styles.brandSub}>Artisan Florist & Custom Studio</p>
              </div>
            </div>
            <p className={styles.brandDesc}>
              Rangkaian bunga segar pilihan harian, buket custom interaktif, dan
              hadiah bermakna yang dirangkai penuh ketelitian untuk orang terkasih.
            </p>
            <span className={styles.studioBadge}>
              <MapPin size={12} />
              <span>Kemang, Jakarta · 09:00 – 20:00</span>
            </span>
          </div>

          {/* 2. Navigation Column */}
          <div>
            <h3 className={styles.colTitle}>Rawflower</h3>
            <ul className={styles.linkList}>
              {NAV_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={(e) => handleHomeNavClick(e, item.href)}
                    className={styles.navLink}
                  >
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* 3. Social & Direct Connect Column */}
          <div>
            <h3 className={styles.colTitle}>Connect With Us</h3>
            <div className={styles.connectStack}>
              <div className={styles.socialRow}>
                <a
                  href="https://instagram.com/rawflower.id"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.socialBtn}
                  aria-label="Instagram RawFlower"
                  title="Instagram @rawflower.id"
                >
                  <Instagram size={16} />
                </a>
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.socialBtn}
                  aria-label="Facebook RawFlower"
                  title="Facebook RawFlower"
                >
                  <span style={{ fontSize: 14, fontWeight: 700 }}>f</span>
                </a>
                <a
                  href="https://linktr.ee/hello.rawflower.id"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.socialBtn}
                  aria-label="Linktree RawFlower"
                  title="Linktree RawFlower"
                >
                  <LinktreeIcon size={16} />
                </a>
                <a
                  href="mailto:rawflower.id@gmail.com"
                  className={styles.socialBtn}
                  aria-label="Email RawFlower"
                  title="rawflower.id@gmail.com"
                >
                  <Mail size={16} />
                </a>
              </div>

              <button
                type="button"
                onClick={() => void handleCopyEmail()}
                className={styles.contactCopyBtn}
                title="Salin alamat email studio"
              >
                {copiedEmail ? <Check size={12} /> : <Copy size={12} />}
                <span>{copiedEmail ? 'Email Disalin!' : 'rawflower.id@gmail.com'}</span>
              </button>
            </div>
          </div>

          {/* 4. Newsletter Newspaper Card */}
          <div className={styles.newsletterCardWrap}>
            <span className={styles.newsletterPin} aria-hidden="true">
              <PushPin3DIcon
                id="newsletter"
                className={styles.newsletterPinSvg}
              />
            </span>
            <article className={styles.newsletterCard}>
              <Image
                src={ASSETS.landing.testimonialCards[1].image}
                alt=""
                aria-hidden="true"
                sizes="(max-width: 960px) 92vw, 340px"
                className={styles.newsletterBg}
              />
              <div className={styles.newsletterBody}>
                <h3 className={styles.colTitle}>Let&apos;s Talk Shop</h3>
                <p className={styles.newsletterCopy}>
                  Dapatkan info koleksi bunga musiman, promo 20% spesial, dan
                  tips perawatan buket langsung di inbox Anda.
                </p>
                <form className={styles.newsletterForm} onSubmit={handleSubscribe}>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (subscribed) setSubscribed(false);
                    }}
                    placeholder="Masukkan email Anda..."
                    aria-label="Email newsletter"
                    className={styles.newsletterInput}
                  />
                  <button
                    type="submit"
                    className={styles.newsletterSubmit}
                    aria-label="Daftar newsletter"
                    disabled={submitting}
                  >
                    <ArrowRight size={15} />
                  </button>
                </form>
                {error && <p className={styles.newsletterErr}>{error}</p>}
                {subscribed && (
                  <p className={styles.newsletterMsg}>
                    <Check size={13} />
                    <span>Terima kasih! Anda sudah terdaftar.</span>
                  </p>
                )}
              </div>
            </article>
          </div>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className={styles.bottomBar}>
        <div className={`container ${styles.bottomInner}`}>
          <span className={styles.copyright}>
            © {new Date().getFullYear()} RawFlower Atelier
          </span>

          <div className={styles.legalLinks}>
            <Link href="/shop">Terms of Service</Link>
            <Link href="/blog">Privacy Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
