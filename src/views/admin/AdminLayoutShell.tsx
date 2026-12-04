'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import {
  FileText,
  FolderTree,
  Images,
  LayoutDashboard,
  Lock,
  LogOut,
  Package,
  Palette,
  Receipt,
  Sparkles,
  Store,
  Users,
} from 'lucide-react';
import { ASSETS } from '@/config/assets';
import { useAuth } from '@/context/AuthContext';
import styles from './AdminViews.module.css';

const ADMIN_LINKS = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/orders', label: 'Orders & Payments', icon: Receipt },
  { href: '/admin/products', label: 'Product', icon: Package },
  { href: '/admin/categories', label: 'Category', icon: FolderTree },
  { href: '/admin/users', label: 'User', icon: Users },
  { href: '/admin/colors', label: 'Color', icon: Palette },
  { href: '/admin/sliders', label: 'Slider', icon: Images },
  { href: '/admin/blogs', label: 'Blog', icon: FileText },
  { href: '/admin/custom-products', label: 'Custom Product', icon: Sparkles },
];

const CUSTOM_SUBLINKS = [
  { href: '/admin/custom-products/paper', label: 'Paper Item' },
  { href: '/admin/custom-products/flower', label: 'Flower Item' },
  { href: '/admin/custom-products/bow', label: 'Bows Item' },
  { href: '/admin/custom-products/additional', label: 'Additional Item' },
];

export function AdminLayoutShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAdmin, loading, signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    router.push('/');
  };

  return (
    <div className={styles.adminShell}>
      <aside className={styles.sidebar}>
        <Link href="/admin" className={styles.brandRow}>
          <Image
            src={ASSETS.brand.logo.image}
            alt={ASSETS.brand.logo.alt}
            width={40}
            height={40}
            style={{ background: '#fdf6e9', borderRadius: '50%', padding: 2 }}
          />
          <div>
            <p className={styles.brandTitle}>RawFlower</p>
            <p className={styles.brandSub}>Admin Portal</p>
          </div>
        </Link>

        <nav className={styles.navList} aria-label="Admin navigation">
          {ADMIN_LINKS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === '/admin'
                ? pathname === '/admin'
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`${styles.navLink} ${active ? styles.navLinkActive : ''}`}
              >
                <Icon size={16} />
                <span>{item.label}</span>
              </Link>
            );
          })}

          <div className={styles.subNavList}>
            {CUSTOM_SUBLINKS.map((sub) => (
              <Link
                key={sub.href}
                href={sub.href}
                className={`${styles.navLink} ${
                  pathname === sub.href ? styles.navLinkActive : ''
                }`}
              >
                <span>• {sub.label}</span>
              </Link>
            ))}
          </div>
        </nav>

        <div className={styles.sidebarBottom}>
          <Link href="/" className={styles.navLink}>
            <Store size={16} />
            <span>Lihat Storefront</span>
          </Link>
          <button
            type="button"
            className={styles.signOutBtn}
            onClick={() => void handleSignOut()}
          >
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <main className={styles.mainArea}>
        {loading ? (
          <div className={styles.panelCard}>
            <p className={styles.pageSubtitle}>Memverifikasi akses Admin RawFlower...</p>
          </div>
        ) : !user ? (
          <div className={styles.guardCard}>
            <Lock size={28} />
            <h1 className={styles.pageTitle} style={{ fontSize: '1.85rem' }}>
              Admin Portal Terkunci
            </h1>
            <p className={styles.pageSubtitle} style={{ maxWidth: 440 }}>
              Silakan masuk menggunakan akun ber-role <strong>admin</strong> untuk
              mengelola produk, gambar, user terdaftar, pesanan, dan pembayaran.
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 8 }}>
              <Link href="/auth/signin" className={styles.primaryBtn}>
                Sign In Admin
              </Link>
              <Link href="/" className={styles.secondaryBtn}>
                Kembali ke Storefront
              </Link>
            </div>
          </div>
        ) : !isAdmin ? (
          <div className={styles.guardCard}>
            <Lock size={28} />
            <h1 className={styles.pageTitle} style={{ fontSize: '1.85rem' }}>
              Akses Khusus Admin
            </h1>
            <p className={styles.pageSubtitle} style={{ maxWidth: 480 }}>
              Akun <strong>{user.email}</strong> saat ini berstatus{' '}
              <strong>customer</strong>. Set field <code>role: &quot;admin&quot;</code>{' '}
              pada dokumen <code>users/{user.uid}</code> di Firestore untuk
              mengaktifkan akses admin penuh.
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 8 }}>
              <Link href="/" className={styles.secondaryBtn}>
                Kembali ke Storefront
              </Link>
              <button
                type="button"
                className={styles.primaryBtn}
                onClick={() => void handleSignOut()}
              >
                Sign Out
              </button>
            </div>
          </div>
        ) : (
          children
        )}
      </main>
    </div>
  );
}
