'use client';

import Image, { type StaticImageData } from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent, type ReactNode } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  User,
} from 'lucide-react';
import { ASSETS } from '@/config/assets';
import { useAuth } from '@/context/AuthContext';
import styles from './AuthViews.module.css';

interface AuthSplitLayoutProps {
  reversed?: boolean;
  eyebrow: string;
  headingStart: string;
  headingItalic: string;
  subheading: string;
  showcaseImage: StaticImageData;
  showcaseAlt: string;
  perkTitle: string;
  perkCopy: string;
  switchPrompt: string;
  switchLabel: string;
  switchHref: string;
  children: ReactNode;
}

function AuthSplitLayout({
  reversed = false,
  eyebrow,
  headingStart,
  headingItalic,
  subheading,
  showcaseImage,
  showcaseAlt,
  perkTitle,
  perkCopy,
  switchPrompt,
  switchLabel,
  switchHref,
  children,
}: AuthSplitLayoutProps) {
  return (
    <main
      className={`${styles.authScreen} ${reversed ? styles.authScreenReversed : ''}`}
    >
      <Image
        src={ASSETS.textures.parchmentBg.image}
        alt=""
        aria-hidden="true"
        sizes="100vw"
        className={styles.authBgTexture}
        priority
      />

      <section className={styles.formColumn}>
        <div className={styles.formCard}>
          <div className={styles.topBar}>
            <Link href="/" className={styles.backHomeLink}>
              <ArrowLeft size={14} />
              <span>Kembali ke Beranda</span>
            </Link>

            <Link
              href="/"
              className={styles.logoWrap}
              aria-label="Raw Flower Home"
            >
              <Image
                src={ASSETS.brand.logo.image}
                alt={ASSETS.brand.logo.alt}
                width={52}
                height={52}
                priority
              />
            </Link>
          </div>

          <div className={styles.cardCenter}>
            <header className={styles.headerBlock}>
              <p className={styles.eyebrow}>{eyebrow}</p>
              <h1 className={styles.heading}>
                {headingStart}
                <span className={styles.headingItalic}>{headingItalic}</span>
              </h1>
              <p className={styles.subheading}>{subheading}</p>
            </header>

            {children}
          </div>

          <div className={styles.cardFooter}>
            <div className={styles.divider} aria-hidden="true" />

            <p className={styles.switchText}>
              {switchPrompt}
              <Link href={switchHref} className={styles.switchLink}>
                {switchLabel}
              </Link>
            </p>
          </div>
        </div>
      </section>

      <aside className={styles.photoColumn}>
        <Image
          src={showcaseImage}
          alt={showcaseAlt}
          className={styles.showcasePhoto}
          sizes="(max-width: 960px) 0px, 55vw"
          placeholder="blur"
          priority
        />
        <div className={styles.photoOverlay}>
          <div className={styles.perkCard}>
            <Image
              src={ASSETS.landing.testimonialCards[2].image}
              alt=""
              aria-hidden="true"
              sizes="480px"
              className={styles.perkPaperBg}
            />
            <div className={styles.perkBody}>
              <p className={styles.perkTitle}>{perkTitle}</p>
              <p className={styles.perkCopy}>{perkCopy}</p>
            </div>
          </div>
        </div>
      </aside>
    </main>
  );
}

function getPasswordStrength(value: string): {
  level: 0 | 1 | 2 | 3;
  label: string;
} {
  if (!value) return { level: 0, label: 'Min. 6 karakter' };
  if (value.length < 6) return { level: 1, label: 'Terlalu pendek' };
  const hasMix = /[A-Z]/.test(value) || /\d/.test(value);
  if (value.length >= 10 && hasMix) return { level: 3, label: 'Kuat' };
  return { level: 2, label: 'Cukup baik' };
}

export function SignInView() {
  const router = useRouter();
  const { signIn } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    const res = await signIn(email, password);
    setSubmitting(false);

    if (!res.success) {
      setError(res.error ?? 'Email atau kata sandi salah.');
      return;
    }

    if (res.data?.role === 'admin') {
      router.push('/admin');
    } else {
      router.push('/shop');
    }
  };

  return (
    <AuthSplitLayout
      eyebrow="Raw Flower Member Access"
      headingStart="Welcome "
      headingItalic="Back"
      subheading="Masuk untuk melihat wishlist tersimpan, keranjang belanja, dan status pesanan buket Anda."
      showcaseImage={ASSETS.auth.signInShowcase.image}
      showcaseAlt={ASSETS.auth.signInShowcase.alt}
      perkTitle="Carry a Bouquet, Carry a Memory"
      perkCopy="Simpan rangkaian favorit Anda dan pesan Custom Bouquet kapan saja lebih cepat."
      switchPrompt="Belum punya akun?"
      switchLabel="Sign Up"
      switchHref="/auth/signup"
    >
      <form className={styles.form} onSubmit={handleSubmit}>
        <label className={styles.field}>
          <span className={styles.fieldLabel}>Email Address</span>
          <div className={styles.inputWrap}>
            <Mail size={15} className={styles.inputIcon} />
            <input
              type="email"
              required
              autoComplete="email"
              placeholder="nama@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={styles.input}
            />
          </div>
        </label>

        <label className={styles.field}>
          <span className={styles.fieldLabel}>Password</span>
          <div className={styles.inputWrap}>
            <Lock size={15} className={styles.inputIcon} />
            <input
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="current-password"
              placeholder="Masukkan kata sandi"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`${styles.input} ${styles.inputWithToggle}`}
            />
            <button
              type="button"
              className={styles.togglePasswordBtn}
              aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
              onClick={() => setShowPassword((prev) => !prev)}
            >
              {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
        </label>

        {error && <p className={styles.errorBox}>{error}</p>}

        <button type="submit" className={styles.submitBtn} disabled={submitting}>
          <span>{submitting ? 'Signing In...' : 'Sign In'}</span>
          <ArrowRight size={14} />
        </button>
      </form>
    </AuthSplitLayout>
  );
}

export function SignUpView() {
  const router = useRouter();
  const { signUp } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const strength = getPasswordStrength(password);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    const res = await signUp(name, email, password);
    if (res.success && phone.trim() && res.data) {
      const { UserController } = await import('@/controllers/User.controller');
      await UserController.updateUser(res.data.id, { phone: phone.trim() });
    }

    setSubmitting(false);

    if (!res.success) {
      setError(res.error ?? 'Gagal membuat akun.');
      return;
    }

    router.push('/shop');
  };

  return (
    <AuthSplitLayout
      reversed
      eyebrow="Join Raw Flower Atelier"
      headingStart="Create "
      headingItalic="Account"
      subheading="Daftar sekarang untuk mulai merangkai Custom Bouquet impian dan menikmati pengalaman belanja eksklusif."
      showcaseImage={ASSETS.auth.signUpShowcase.image}
      showcaseAlt={ASSETS.auth.signUpShowcase.alt}
      perkTitle="Handcrafted Floral Artistry"
      perkCopy="Dapatkan akses ke Studio Custom Bouquet, catatan ucapan pribadi, dan riwayat pesanan lengkap."
      switchPrompt="Sudah memiliki akun?"
      switchLabel="Sign In"
      switchHref="/auth/signin"
    >
      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.formRow}>
          <label className={styles.field}>
            <span className={styles.fieldLabel}>Full Name</span>
            <div className={styles.inputWrap}>
              <User size={15} className={styles.inputIcon} />
              <input
                type="text"
                required
                autoComplete="name"
                placeholder="Nama lengkap"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={styles.input}
              />
            </div>
          </label>

          <label className={styles.field}>
            <span className={styles.fieldHeader}>
              <span className={styles.fieldLabel}>Phone / WhatsApp</span>
              <span className={styles.optionalHint}>Opsional</span>
            </span>
            <div className={styles.inputWrap}>
              <Phone size={15} className={styles.inputIcon} />
              <input
                type="tel"
                autoComplete="tel"
                placeholder="0812-xxxx-xxxx"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={styles.input}
              />
            </div>
          </label>
        </div>

        <label className={styles.field}>
          <span className={styles.fieldLabel}>Email Address</span>
          <div className={styles.inputWrap}>
            <Mail size={15} className={styles.inputIcon} />
            <input
              type="email"
              required
              autoComplete="email"
              placeholder="nama@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={styles.input}
            />
          </div>
        </label>

        <label className={styles.field}>
          <span className={styles.fieldLabel}>Password</span>
          <div className={styles.inputWrap}>
            <Lock size={15} className={styles.inputIcon} />
            <input
              type={showPassword ? 'text' : 'password'}
              required
              minLength={6}
              autoComplete="new-password"
              placeholder="Minimal 6 karakter"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`${styles.input} ${styles.inputWithToggle}`}
            />
            <button
              type="button"
              className={styles.togglePasswordBtn}
              aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
              onClick={() => setShowPassword((prev) => !prev)}
            >
              {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
          <div className={styles.strengthRow} aria-live="polite">
            <div className={styles.strengthBars} aria-hidden="true">
              {[1, 2, 3].map((segment) => (
                <span
                  key={segment}
                  className={`${styles.strengthSegment} ${
                    strength.level >= segment
                      ? strength.level === 1
                        ? styles.strengthWeak
                        : strength.level === 2
                          ? styles.strengthMedium
                          : styles.strengthStrong
                      : ''
                  }`}
                />
              ))}
            </div>
            <span className={styles.strengthText}>{strength.label}</span>
          </div>
        </label>

        {error && <p className={styles.errorBox}>{error}</p>}

        <button type="submit" className={styles.submitBtn} disabled={submitting}>
          <span>{submitting ? 'Creating Account...' : 'Sign Up'}</span>
          <ArrowRight size={14} />
        </button>
      </form>
    </AuthSplitLayout>
  );
}
