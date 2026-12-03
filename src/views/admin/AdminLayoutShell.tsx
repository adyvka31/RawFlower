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
  LogOut,
  Package,
  Palette,
  Sparkles,
  Store,
  Users,
} from 'lucide-react';
import { ASSETS } from '@/config/assets';
import { useAuth } from '@/context/AuthContext';
import styles from './AdminViews.module.css';

const ADMIN_LINKS = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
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
            <p className={styles.brandTitle}>Raw Flower</p>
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
        {!loading && (!user || !isAdmin) && (
          <div className={styles.noticeBanner}>
            {user
              ? 'Akun Anda saat ini berstatus customer. Untuk menyimpan perubahan ke Firestore, set field role: "admin" pada dokumen users/{uid} Anda.'
              : 'Anda belum login sebagai Admin. Silakan masuk di /auth/signin terlebih dahulu untuk mengelola database Firestore.'}
          </div>
        )}
        {children}
      </main>
    </div>
  );
}
