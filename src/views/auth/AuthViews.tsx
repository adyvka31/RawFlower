'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { ASSETS } from '@/config/assets';
import { useAuth } from '@/context/AuthContext';
import styles from './AuthViews.module.css';

export function SignInView() {
  const router = useRouter();
  const { signIn } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
    <main className={styles.authScreen}>
      <section className={styles.formColumn}>
        <div className={styles.formInner}>
          <Link href="/" className={styles.logoWrap} aria-label="Raw Flower Home">
            <Image
              src={ASSETS.brand.logo.image}
              alt={ASSETS.brand.logo.alt}
              width={68}
              height={68}
              priority
            />
          </Link>

          <h1 className={styles.heading}>Hi, Welcome back! 👋</h1>

          <form className={styles.form} onSubmit={handleSubmit}>
            <div className={styles.outlinedField}>
              <label htmlFor="signin-email" className={styles.floatingLabel}>
                Email
              </label>
              <input
                id="signin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={styles.outlinedInput}
              />
            </div>

            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              aria-label="Password"
              className={styles.filledInput}
            />

            {error && <p className={styles.errorBox}>{error}</p>}

            <button type="submit" className={styles.submitBtn} disabled={submitting}>
              {submitting ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <p className={styles.switchText}>
            Don&apos;t have an account yet?
            <Link href="/auth/signup" className={styles.switchLink}>
              Sign Up
            </Link>
          </p>
        </div>
      </section>

      <aside className={styles.photoColumn}>
        <Image
          src={ASSETS.auth.signInShowcase.image}
          alt={ASSETS.auth.signInShowcase.alt}
          className={styles.showcasePhoto}
          placeholder="blur"
          priority
        />
      </aside>
    </main>
  );
}

export function SignUpView() {
  const router = useRouter();
  const { signUp } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    const res = await signUp(name, email, password);
    if (res.success && phone.trim() && res.data) {
      // Optional phone stored cleanly on first signup
      const { UserController } = await import('@/controllers');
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
    <main className={styles.authScreen}>
      <section className={styles.formColumn}>
        <div className={styles.formInner}>
          <Link href="/" className={styles.logoWrap} aria-label="Raw Flower Home">
            <Image
              src={ASSETS.brand.logo.image}
              alt={ASSETS.brand.logo.alt}
              width={68}
              height={68}
              priority
            />
          </Link>

          <h1 className={styles.heading}>Create Your Account</h1>

          <form className={styles.form} onSubmit={handleSubmit}>
            <div className={styles.outlinedField}>
              <label htmlFor="signup-name" className={styles.floatingLabel}>
                Your Name
              </label>
              <input
                id="signup-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={styles.outlinedInput}
              />
            </div>

            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              aria-label="Email"
              className={styles.filledInput}
            />

            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              aria-label="Password"
              className={styles.filledInput}
            />

            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Phone Number"
              aria-label="Phone Number"
              className={styles.filledInput}
            />

            {error && <p className={styles.errorBox}>{error}</p>}

            <button type="submit" className={styles.submitBtn} disabled={submitting}>
              {submitting ? 'Creating Account...' : 'Sign Up'}
            </button>
          </form>

          <p className={styles.switchText}>
            Already have an account?
            <Link href="/auth/signin" className={styles.switchLink}>
              Sign in
            </Link>
          </p>
        </div>
      </section>

      <aside className={styles.photoColumn}>
        <Image
          src={ASSETS.auth.signUpShowcase.image}
          alt={ASSETS.auth.signUpShowcase.alt}
          className={styles.showcasePhoto}
          placeholder="blur"
          priority
        />
      </aside>
    </main>
  );
}
