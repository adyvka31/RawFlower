'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  ArrowRight,
  Bell,
  ChevronDown,
  ChevronRight,
  FileText,
  Images,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Menu,
  MessageSquareQuote,
  Package,
  Palette,
  Receipt,
  Search,
  Sparkles,
  Star,
  Store,
  Users,
  X,
} from 'lucide-react';
import { ASSETS } from '@/config/assets';
import { useAuth } from '@/context/AuthContext';
import { InquiryController } from '@/controllers/Inquiry.controller';
import { formatCurrency } from '@/lib/format';
import { OrderModel, type Order } from '@/models';
import { seedDefaultStorefrontData } from '@/services/seedStorefront';
import styles from './AdminViews.module.css';

const ADMIN_NAV_GROUPS = [
  {
    section: 'Overview & Transaksi',
    items: [
      { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
      { href: '/admin/orders', label: 'Orders & Shipping', icon: Receipt },
      { href: '/admin/users', label: 'Users & Roles', icon: Users },
      { href: '/admin/inquiries', label: 'Get In Touch', icon: Mail },
    ],
  },
  {
    section: 'Storefront CMS',
    items: [
      { href: '/admin/products', label: 'Product / Collection', icon: Package },
      { href: '/admin/popular-products', label: 'Popular Product', icon: Star },
      { href: '/admin/blogs', label: 'Blog & Journal', icon: FileText },
      { href: '/admin/testimonials', label: 'Testimonial', icon: MessageSquareQuote },
      { href: '/admin/sliders', label: 'Shop & Blog Slider', icon: Images },
      { href: '/admin/colors', label: 'Paper Colors', icon: Palette },
    ],
  },
];

const CUSTOM_SUBLINKS = [
  { href: '/admin/custom-products', label: 'All Folders' },
  { href: '/admin/custom-products/paper', label: 'Paper Item' },
  { href: '/admin/custom-products/flower', label: 'Flower Item' },
  { href: '/admin/custom-products/bow', label: 'Bows Item' },
  { href: '/admin/custom-products/additional', label: 'Additional Item' },
];

const GLOBAL_SEARCH_INDEX = [
  { title: 'Dashboard', category: 'Overview', path: '/admin', desc: 'Ringkasan penjualan, katalog, order & pesan' },
  { title: 'Product / Collection', category: 'Storefront', path: '/admin/products', desc: 'Kelola seluruh koleksi shop, tab kategori, stok & detail' },
  { title: 'Popular Product', category: 'Storefront', path: '/admin/popular-products', desc: 'Kelola produk unggulan homepage (manual & template)' },
  { title: 'Blog & Journal', category: 'Content', path: '/admin/blogs', desc: 'Artikel editorial & halaman blog detail' },
  { title: 'Testimonial', category: 'Content', path: '/admin/testimonials', desc: 'Kelola ulasan Happy Customer di halaman home' },
  { title: 'Shop & Blog Slider', category: 'Content', path: '/admin/sliders', desc: 'Banner promo halaman Shop & Blog' },
  { title: 'Paper Colors', category: 'Storefront', path: '/admin/colors', desc: 'Opsi warna kertas pembungkus produk' },
  { title: 'Orders & Shipping', category: 'Orders', path: '/admin/orders', desc: 'Verifikasi pembayaran, resi, & status pengiriman' },
  { title: 'Users & Roles', category: 'Users', path: '/admin/users', desc: 'Tracking user terdaftar, role admin/customer & belanja' },
  { title: 'Get In Touch', category: 'Messages', path: '/admin/inquiries', desc: 'Pesan konsultasi buket dari form halaman depan' },
  { title: 'Custom Paper Items', category: 'Studio', path: '/admin/custom-products/paper', desc: 'Kertas wrapping Custom Bouquet Studio' },
  { title: 'Custom Flower Items', category: 'Studio', path: '/admin/custom-products/flower', desc: 'Bunga satuan drag & drop Custom Studio' },
  { title: 'Custom Bow Items', category: 'Studio', path: '/admin/custom-products/bow', desc: 'Pita dekoratif Custom Bouquet Studio' },
  { title: 'Custom Additional Items', category: 'Studio', path: '/admin/custom-products/additional', desc: 'Kartu ucapan & aksesori tambahan' },
];

function getHeaderMeta(pathname: string): { title: string; subtitle: string } {
  if (pathname === '/admin') {
    return {
      title: 'Dashboard',
      subtitle: 'Welcome back, Admin. Ringkasan toko & performa hari ini.',
    };
  }
  if (pathname.startsWith('/admin/orders')) {
    return {
      title: 'Orders & Shipping',
      subtitle: 'Monitor pembayaran, bukti transfer, resi, dan pengiriman.',
    };
  }
  if (pathname.startsWith('/admin/popular-products')) {
    return {
      title: 'Popular Product',
      subtitle: 'Kelola produk unggulan homepage dari template koleksi atau tambah manual.',
    };
  }
  if (pathname.startsWith('/admin/products')) {
    return {
      title: 'Product / Collection',
      subtitle: 'Kelola seluruh katalog toko, tab kategori Shop, harga, stok & varian.',
    };
  }
  if (pathname.startsWith('/admin/users')) {
    return {
      title: 'Users & Roles',
      subtitle: 'Tracking akun terdaftar, role admin/customer, dan belanja.',
    };
  }
  if (pathname.startsWith('/admin/categories')) {
    return {
      title: 'Tab Kategori Koleksi',
      subtitle: 'Atur tab kategori Shop & slider Explore Our Package.',
    };
  }
  if (pathname.startsWith('/admin/colors')) {
    return {
      title: 'Paper Colors',
      subtitle: 'Kelola palet warna kertas pembungkus produk.',
    };
  }
  if (pathname.startsWith('/admin/sliders')) {
    return {
      title: 'Shop & Blog Slider',
      subtitle: 'Kelola banner promosi halaman Shop dan Blog.',
    };
  }
  if (pathname.startsWith('/admin/blogs')) {
    return {
      title: 'Blog & Journal',
      subtitle: 'Publikasikan artikel editorial dan detail blog.',
    };
  }
  if (pathname.startsWith('/admin/testimonials')) {
    return {
      title: 'Testimonial',
      subtitle: 'Kelola ulasan Happy Customer yang tampil di halaman Home.',
    };
  }
  if (pathname.startsWith('/admin/inquiries')) {
    return {
      title: 'Get In Touch',
      subtitle: 'Kelola pesan masuk konsultasi & pertanyaan pelanggan.',
    };
  }
  if (pathname.startsWith('/admin/custom-products')) {
    return {
      title: 'Custom Products',
      subtitle: 'Kelola elemen kanvas interaktif Custom Bouquet Studio.',
    };
  }
  return {
    title: 'Admin Portal',
    subtitle: 'Kelola sistem dan konten RawFlower Atelier.',
  };
}

export function AdminLayoutShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, profile, isAdmin, loading, signOut } = useAuth();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [customOpen, setCustomOpen] = useState(
    pathname.startsWith('/admin/custom-products')
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [unreadInquiriesCount, setUnreadInquiriesCount] = useState(0);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user || !isAdmin) return;
    let active = true;
    Promise.all([
      OrderModel.findAll().catch(() => [] as Order[]),
      InquiryController.listInquiries().catch(() => ({ success: false, data: [] })),
    ])
      .then(([ordersList, inquiriesRes]) => {
        if (!active) return;
        setRecentOrders(ordersList.slice(0, 5));
        const unread = (inquiriesRes.data ?? []).filter(
          (item) => item.status === 'unread'
        ).length;
        setUnreadInquiriesCount(unread);
      })
      .catch(() => {});

    const seedFlagKey = 'rawflower_auto_seed_v1';
    if (
      typeof window !== 'undefined' &&
      window.localStorage.getItem(seedFlagKey) !== 'done'
    ) {
      seedDefaultStorefrontData()
        .then((res) => {
          if (!active) return;
          if (res.failedCollections.length === 0) {
            window.localStorage.setItem(seedFlagKey, 'done');
          }
          if (res.totalInserted > 0) {
            window.dispatchEvent(new CustomEvent('rawflower:storefront-synced'));
          }
        })
        .catch(() => {});
    }

    return () => {
      active = false;
    };
  }, [user, isAdmin]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (searchRef.current && !searchRef.current.contains(target)) {
        setSearchOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setNotifOpen(false);
        setProfileOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return GLOBAL_SEARCH_INDEX.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.desc.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const headerMeta = getHeaderMeta(pathname);
  const displayName =
    profile?.name || user?.displayName || user?.email?.split('@')[0] || 'Admin';
  const initials = displayName
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  const pendingOrPaidCount = recentOrders.filter(
    (o) => o.status === 'pending' || o.status === 'paid'
  ).length;

  const handleSignOut = async () => {
    setProfileOpen(false);
    await signOut();
    router.push('/');
  };

  return (
    <div className={styles.adminViewport}>
      {mobileOpen && (
        <div
          className={styles.sidebarBackdrop}
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Fixed Luxury White Sidebar (Khayae Style) */}
      <aside
        className={`${styles.sidebar} ${mobileOpen ? styles.sidebarOpen : ''}`}
      >
        <div className={styles.sidebarHeader}>
          <button
            type="button"
            className={styles.sidebarCloseBtn}
            aria-label="Close navigation"
            onClick={() => setMobileOpen(false)}
          >
            <X size={20} />
          </button>
          <Link
            href="/admin"
            className={styles.brandLink}
            onClick={() => setMobileOpen(false)}
          >
            <div className={styles.brandTitleRow}>
              <Image
                src={ASSETS.brand.logo.image}
                alt={ASSETS.brand.logo.alt}
                width={42}
                height={42}
                className={styles.brandLogo}
              />
              <span className={styles.brandTitle}>RawFlower</span>
            </div>
            <span className={styles.sidebarSubtitle}>CMS Administrator</span>
          </Link>
        </div>

        <nav className={styles.navList} aria-label="Admin navigation">
          {ADMIN_NAV_GROUPS.map((group) => (
            <div key={group.section}>
              <p className={styles.sidebarSectionLabel}>{group.section}</p>
              {group.items.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === '/admin'
                    ? pathname === '/admin'
                    : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`${styles.navItem} ${
                      active ? styles.navItemActive : ''
                    }`}
                  >
                    <span className={styles.navItemLeft}>
                      <Icon size={18} strokeWidth={active ? 2 : 1.6} />
                      <span>{item.label}</span>
                    </span>
                    {item.href === '/admin/inquiries' &&
                      unreadInquiriesCount > 0 && (
                        <span className={styles.navBadge}>
                          {unreadInquiriesCount}
                        </span>
                      )}
                  </Link>
                );
              })}
            </div>
          ))}

          <div>
            <button
              type="button"
              onClick={() => setCustomOpen((prev) => !prev)}
              className={`${styles.navItem} ${
                pathname.startsWith('/admin/custom-products')
                  ? styles.navItemActive
                  : ''
              }`}
            >
              <span className={styles.navItemLeft}>
                <Sparkles size={18} strokeWidth={1.6} />
                <span>Custom Product</span>
              </span>
              <ChevronRight
                size={16}
                className={`${styles.navChevron} ${
                  customOpen ? styles.navChevronOpen : ''
                }`}
              />
            </button>

            <div
              className={`${styles.subMenu} ${
                customOpen ? styles.subMenuOpen : ''
              }`}
            >
              {CUSTOM_SUBLINKS.map((sub) => (
                <Link
                  key={sub.href}
                  href={sub.href}
                  onClick={() => setMobileOpen(false)}
                  className={`${styles.subNavItem} ${
                    pathname === sub.href ? styles.subNavItemActive : ''
                  }`}
                >
                  {sub.label}
                </Link>
              ))}
            </div>
          </div>
        </nav>

        <div className={styles.sidebarFooter}>
          <Link
            href="/"
            className={styles.storeCardLink}
            onClick={() => setMobileOpen(false)}
          >
            <Store size={22} strokeWidth={1.6} className={styles.storeCardIcon} />
            <div className={styles.storeCardText}>
              <h4>Storefront</h4>
              <p>Lihat tampilan website</p>
            </div>
            <ArrowRight size={16} className={styles.storeCardArrow} />
          </Link>

          {user && (
            <button
              type="button"
              className={styles.signOutBtn}
              onClick={() => void handleSignOut()}
            >
              <LogOut size={16} />
              <span>Sign Out</span>
            </button>
          )}
        </div>
      </aside>

      {/* Right Main Area */}
      <div className={styles.mainLayoutContent}>
        <header className={styles.headerBar}>
          <div className={styles.headerLeft}>
            <button
              type="button"
              className={styles.menuToggleBtn}
              aria-label="Toggle navigation menu"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={22} />
            </button>

            <div className={styles.headerTitleWrap}>
              <h1 className={styles.headerPageTitle}>{headerMeta.title}</h1>
              <p className={styles.headerPageSub}>{headerMeta.subtitle}</p>
            </div>
          </div>

          <div className={styles.headerRight}>
            <div className={styles.headerSearch} ref={searchRef}>
              <Search size={17} className={styles.headerSearchIcon} />
              <input
                type="text"
                placeholder="Cari menu admin (Orders, Products, Users)..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchOpen(true);
                }}
                onFocus={() => {
                  if (searchQuery.trim()) setSearchOpen(true);
                }}
                className={styles.headerSearchInput}
              />
              {searchQuery && (
                <button
                  type="button"
                  className={styles.headerSearchClear}
                  aria-label="Clear search"
                  onClick={() => {
                    setSearchQuery('');
                    setSearchOpen(false);
                  }}
                >
                  <X size={14} />
                </button>
              )}

              {searchOpen && searchQuery.trim() && (
                <div className={styles.headerSearchDropdown}>
                  <div className={styles.searchDropdownHeader}>
                    <span>
                      Hasil untuk <strong>&quot;{searchQuery}&quot;</strong>
                    </span>
                    <span>{searchResults.length} hasil</span>
                  </div>
                  {searchResults.length > 0 ? (
                    searchResults.map((item) => (
                      <button
                        key={item.path}
                        type="button"
                        className={styles.searchResultRow}
                        onClick={() => {
                          router.push(item.path);
                          setSearchOpen(false);
                          setSearchQuery('');
                        }}
                      >
                        <div>
                          <p className={styles.searchResultTitle}>{item.title}</p>
                          <p className={styles.searchResultDesc}>{item.desc}</p>
                        </div>
                        <span className={styles.searchBadge}>
                          {item.category}
                        </span>
                      </button>
                    ))
                  ) : (
                    <div
                      style={{
                        padding: '18px 16px',
                        textAlign: 'center',
                        fontSize: 12,
                        color: '#888888',
                      }}
                    >
                      Tidak ditemukan menu yang cocok.
                    </div>
                  )}
                </div>
              )}
            </div>

            {user && isAdmin && (
              <div className={styles.dropdownWrap} ref={notifRef}>
                <button
                  type="button"
                  className={styles.iconTriggerBtn}
                  aria-label="Notifications"
                  onClick={() => {
                    setNotifOpen((prev) => !prev);
                    setProfileOpen(false);
                  }}
                >
                  <Bell size={20} strokeWidth={1.6} />
                  {pendingOrPaidCount > 0 && (
                    <span className={styles.notifBadge}>
                      {pendingOrPaidCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className={styles.popoverMenu}>
                    <div className={styles.popoverHead}>
                      <h4>Aktivitas Order</h4>
                      <span style={{ fontSize: 11, color: '#874321', fontWeight: 600 }}>
                        Terbaru
                      </span>
                    </div>
                    <div className={styles.popoverList}>
                      {recentOrders.length === 0 ? (
                        <div className={styles.popoverItem}>
                          Belum ada order terbaru.
                        </div>
                      ) : (
                        recentOrders.map((order) => (
                          <Link
                            key={order.id}
                            href="/admin/orders"
                            className={styles.popoverItem}
                            onClick={() => setNotifOpen(false)}
                          >
                            <div>
                              <strong>{order.address.recipientName}</strong> ·{' '}
                              {formatCurrency(order.totalAmount)}
                              <div style={{ fontSize: 11, color: '#888888' }}>
                                Status: {order.status} ·{' '}
                                {order.paymentMethod.provider}
                              </div>
                            </div>
                          </Link>
                        ))
                      )}
                    </div>
                    <Link
                      href="/admin/orders"
                      className={styles.popoverFooterLink}
                      onClick={() => setNotifOpen(false)}
                    >
                      Lihat Semua Orders &amp; Payments
                    </Link>
                  </div>
                )}
              </div>
            )}

            <div className={styles.dropdownWrap} ref={profileRef}>
              <button
                type="button"
                className={styles.profileTrigger}
                onClick={() => {
                  setProfileOpen((prev) => !prev);
                  setNotifOpen(false);
                }}
              >
                <span className={styles.profileAvatar}>{initials || 'RF'}</span>
                <div className={styles.profileMeta}>
                  <span className={styles.profileName}>{displayName}</span>
                  <span className={styles.profileRole}>
                    {isAdmin ? 'Super Admin' : user ? 'Customer' : 'Guest'}
                  </span>
                </div>
                <ChevronDown size={15} />
              </button>

              {profileOpen && (
                <div className={`${styles.popoverMenu} ${styles.profileMenu}`}>
                  <Link
                    href="/"
                    className={styles.profileMenuItem}
                    onClick={() => setProfileOpen(false)}
                  >
                    <Store size={15} />
                    <span>Lihat Storefront</span>
                  </Link>
                  {user ? (
                    <button
                      type="button"
                      className={`${styles.profileMenuItem} ${styles.profileMenuLogout}`}
                      onClick={() => void handleSignOut()}
                    >
                      <LogOut size={15} />
                      <span>Logout</span>
                    </button>
                  ) : (
                    <Link
                      href="/auth/signin"
                      className={styles.profileMenuItem}
                      onClick={() => setProfileOpen(false)}
                    >
                      <Lock size={15} />
                      <span>Sign In</span>
                    </Link>
                  )}
                </div>
              )}
            </div>
          </div>
        </header>

        <main className={styles.pageWrapper}>
          {loading ? (
            <div className={styles.guardCard}>
              <p className={styles.listSub}>Memverifikasi akses Admin RawFlower...</p>
            </div>
          ) : !user ? (
            <div className={styles.guardCard}>
              <span className={styles.guardIconWrap}>
                <Lock size={24} />
              </span>
              <h2 className={styles.headerPageTitle}>Admin Portal Terkunci</h2>
              <p className={styles.headerPageSub} style={{ maxWidth: 440 }}>
                Silakan masuk menggunakan akun ber-role <strong>admin</strong> untuk
                mengelola seluruh produk, gambar, user terdaftar, order, dan
                pembayaran.
              </p>
              <div style={{ display: 'flex', gap: 10, marginTop: 6 }}>
                <Link href="/auth/signin" className={styles.btnSolid}>
                  Sign In Admin
                </Link>
                <Link href="/" className={styles.btnOutline}>
                  Kembali ke Storefront
                </Link>
              </div>
            </div>
          ) : !isAdmin ? (
            <div className={styles.guardCard}>
              <span className={styles.guardIconWrap}>
                <Lock size={24} />
              </span>
              <h2 className={styles.headerPageTitle}>Akses Khusus Admin</h2>
              <p className={styles.headerPageSub} style={{ maxWidth: 460 }}>
                Akun <strong>{user.email}</strong> saat ini berstatus{' '}
                <strong>customer</strong>. Set field{' '}
                <code>role: &quot;admin&quot;</code> pada dokumen{' '}
                <code>users/{user.uid}</code> di Firestore untuk mengaktifkan akses
                admin penuh.
              </p>
              <div style={{ display: 'flex', gap: 10, marginTop: 6 }}>
                <Link href="/" className={styles.btnOutline}>
                  Kembali ke Storefront
                </Link>
                <button
                  type="button"
                  className={styles.btnSolid}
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
    </div>
  );
}
