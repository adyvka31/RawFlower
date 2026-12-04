'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';
import {
  ChevronDown,
  Heart,
  Inbox,
  Menu,
  ShoppingCart,
  X,
} from 'lucide-react';
import { ASSETS } from '@/config/assets';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { InquiryController } from '@/controllers/Inquiry.controller';
import { formatCurrency, formatDate } from '@/lib/format';
import type { Inquiry } from '@/models';
import { StoreFooter } from './StoreFooter';
import styles from './StoreChrome.module.css';

export { StoreFooter };

export function AnnouncementBar() {
  return (
    <div className={styles.announcement}>
      Celebrate Special Moments with 20% Off All Bouquets!
    </div>
  );
}

export function StoreNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, profile, isAdmin, signOut } = useAuth();
  const { itemCount, openDrawer } = useCart();
  const { count: wishlistCount } = useWishlist();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const [inboxOpen, setInboxOpen] = useState(false);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [inboxLoading, setInboxLoading] = useState(false);
  const [inboxError, setInboxError] = useState<string | null>(null);

  const loadCustomerInquiries = useCallback(async () => {
    if (!user) {
      setInquiries([]);
      setInboxError(null);
      return;
    }
    setInboxLoading(true);
    const res = await InquiryController.listCustomerInquiries(
      user.uid,
      user.email ?? undefined
    );
    if (res.success && res.data) {
      setInquiries(res.data);
      setInboxError(null);
    } else if (!res.success && res.error) {
      setInboxError(
        res.error.includes('permissions')
          ? 'Pesan tidak dapat dimuat karena aturan firestore.rules untuk customer belum di-Publish di Firebase Console.'
          : res.error
      );
    }
    setInboxLoading(false);
  }, [user]);

  useEffect(() => {
    void loadCustomerInquiries();
    const handleUpdated = () => {
      void loadCustomerInquiries();
    };
    window.addEventListener('rawflower:inquiries-updated', handleUpdated);
    return () => {
      window.removeEventListener('rawflower:inquiries-updated', handleUpdated);
    };
  }, [loadCustomerInquiries]);

  useEffect(() => {
    if (!userMenuOpen) return;
    const handlePointerDown = (e: globalThis.MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setUserMenuOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [userMenuOpen]);

  useEffect(() => {
    if (!inboxOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setInboxOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [inboxOpen]);

  const unreadRepliesCount = inquiries.filter(
    (item) => Boolean(item.adminReply) && item.customerReadReply === false
  ).length;

  const handleOpenInbox = async () => {
    setInboxOpen(true);
    if (!user) return;
    setInboxLoading(true);
    const res = await InquiryController.listCustomerInquiries(
      user.uid,
      user.email ?? undefined
    );
    if (res.success && res.data) {
      const list = res.data;
      setInquiries(list);
      setInboxError(null);
      const unreadIds = list
        .filter((item) => Boolean(item.adminReply) && item.customerReadReply === false)
        .map((item) => item.id);
      if (unreadIds.length > 0) {
        await InquiryController.markCustomerRepliesRead(unreadIds);
        setInquiries((prev) =>
          prev.map((item) =>
            unreadIds.includes(item.id)
              ? { ...item, customerReadReply: true }
              : item
          )
        );
      }
    } else if (!res.success && res.error) {
      setInboxError(
        res.error.includes('permissions')
          ? 'Pesan tidak dapat dimuat karena aturan firestore.rules untuk customer belum di-Publish di Firebase Console.'
          : res.error
      );
    }
    setInboxLoading(false);
  };

  const displayName =
    profile?.name || user?.displayName || user?.email?.split('@')[0] || 'Guest';
  const initials = displayName
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  const handleSignOut = async () => {
    setUserMenuOpen(false);
    await signOut();
    router.push('/');
  };

  const handleHomeClick = (e: MouseEvent<HTMLAnchorElement>) => {
    setMobileOpen(false);
    if (pathname === '/') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <>
      <header className={styles.navbarWrap}>
      <div className={`container ${styles.navbarInner}`}>
        {/* Left: User pill (signed in) OR Guest nav links */}
        <div className={styles.navLeft}>
          <button
            type="button"
            className={styles.mobileMenuBtn}
            aria-label="Toggle navigation menu"
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          {user ? (
            <div ref={userMenuRef} className={`${styles.userMenu} ${styles.desktopOnly}`}>
              <button
                type="button"
                className={styles.userBadge}
                aria-expanded={userMenuOpen}
                aria-haspopup="menu"
                onClick={() => setUserMenuOpen((prev) => !prev)}
              >
                <span className={styles.avatarCircle}>{initials || 'RF'}</span>
                <span className={styles.userName}>{displayName}</span>
                <ChevronDown
                  size={14}
                  className={`${styles.userChevron} ${
                    userMenuOpen ? styles.userChevronOpen : ''
                  }`}
                />
              </button>

              <div
                className={`${styles.userDropdown} ${
                  userMenuOpen ? styles.userDropdownOpen : ''
                }`}
                role="menu"
                aria-hidden={!userMenuOpen}
              >
                <Link
                  href="/shop"
                  role="menuitem"
                  tabIndex={userMenuOpen ? 0 : -1}
                  className={styles.dropdownItem}
                  onClick={() => setUserMenuOpen(false)}
                >
                  Shop Collection
                </Link>
                <Link
                  href="/custom-bouquet"
                  role="menuitem"
                  tabIndex={userMenuOpen ? 0 : -1}
                  className={styles.dropdownItem}
                  onClick={() => setUserMenuOpen(false)}
                >
                  Custom Bouquet Studio
                </Link>
                <Link
                  href="/blog"
                  role="menuitem"
                  tabIndex={userMenuOpen ? 0 : -1}
                  className={styles.dropdownItem}
                  onClick={() => setUserMenuOpen(false)}
                >
                  Blog &amp; Stories
                </Link>
                <Link
                  href="/cart"
                  role="menuitem"
                  tabIndex={userMenuOpen ? 0 : -1}
                  className={styles.dropdownItem}
                  onClick={() => setUserMenuOpen(false)}
                >
                  Shopping Cart ({itemCount})
                </Link>
                <Link
                  href="/orders"
                  role="menuitem"
                  tabIndex={userMenuOpen ? 0 : -1}
                  className={styles.dropdownItem}
                  onClick={() => setUserMenuOpen(false)}
                >
                  Pesanan Saya
                </Link>
                {isAdmin && (
                  <Link
                    href="/admin"
                    role="menuitem"
                    tabIndex={userMenuOpen ? 0 : -1}
                    className={styles.dropdownItem}
                    onClick={() => setUserMenuOpen(false)}
                  >
                    Admin Dashboard
                  </Link>
                )}
                <button
                  type="button"
                  role="menuitem"
                  tabIndex={userMenuOpen ? 0 : -1}
                  className={styles.dropdownItem}
                  onClick={handleSignOut}
                >
                  Sign Out
                </button>
              </div>
            </div>
          ) : (
            <nav className={`${styles.navLeft} ${styles.desktopOnly}`} aria-label="Primary">
              <Link
                href="/"
                onClick={handleHomeClick}
                className={`${styles.navLink} ${pathname === '/' ? styles.navLinkActive : ''}`}
              >
                Home
              </Link>
              <Link href="/#about" className={styles.navLink}>
                About
              </Link>
              <Link
                href="/shop"
                className={`${styles.navLink} ${pathname.startsWith('/shop') ? styles.navLinkActive : ''}`}
              >
                Shop
              </Link>
              <Link
                href="/blog"
                className={`${styles.navLink} ${pathname.startsWith('/blog') ? styles.navLinkActive : ''}`}
              >
                Blog
              </Link>
            </nav>
          )}
        </div>

        {/* Center: Circular RawFlower Emblem */}
        <Link
          href="/"
          onClick={handleHomeClick}
          className={styles.logoLink}
          aria-label="RawFlower Home"
        >
          <Image
            src={ASSETS.brand.logo.image}
            alt={ASSETS.brand.logo.alt}
            width={60}
            height={60}
            className={styles.logoImage}
            priority
          />
        </Link>

        {/* Right: Sign In / Sign Up OR Wishlist + Cart */}
        <div className={styles.navRight}>
          {user ? (
            <>
              <button
                type="button"
                className={styles.iconBtn}
                aria-label="Pesan Saya (Inbox)"
                title="Pesan Saya"
                onClick={() => void handleOpenInbox()}
              >
                <Inbox size={20} strokeWidth={1.7} />
                {unreadRepliesCount > 0 && (
                  <span className={styles.badgeCount}>{unreadRepliesCount}</span>
                )}
              </button>
              <Link
                href="/shop?view=wishlist"
                className={styles.iconBtn}
                aria-label="Wishlist"
                title={`Wishlist (${wishlistCount})`}
              >
                <Heart size={20} strokeWidth={1.7} />
                {wishlistCount > 0 && (
                  <span className={styles.badgeCount}>{wishlistCount}</span>
                )}
              </Link>
              <button
                type="button"
                className={styles.iconBtn}
                aria-label="Open shopping cart"
                onClick={openDrawer}
              >
                <ShoppingCart size={20} strokeWidth={1.7} />
                {itemCount > 0 && (
                  <span className={styles.badgeCount}>{itemCount}</span>
                )}
              </button>
            </>
          ) : (
            <div className={`${styles.navRight} ${styles.desktopOnly}`}>
              <Link href="/auth/signin" className={styles.signInBtn}>
                Sign In
              </Link>
              <Link href="/auth/signup" className={styles.signUpBtn}>
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>

      {mobileOpen && (
        <nav className={styles.mobileNavDrawer} aria-label="Mobile menu">
          <Link href="/" onClick={handleHomeClick}>
            Home
          </Link>
          <Link href="/#about" onClick={() => setMobileOpen(false)}>
            About
          </Link>
          <Link href="/shop" onClick={() => setMobileOpen(false)}>
            Shop
          </Link>
          <Link href="/custom-bouquet" onClick={() => setMobileOpen(false)}>
            Custom Bouquet
          </Link>
          <Link href="/blog" onClick={() => setMobileOpen(false)}>
            Blog
          </Link>
          {user ? (
            <>
              <Link href="/cart" onClick={() => setMobileOpen(false)}>
                Cart ({itemCount})
              </Link>
              <Link href="/orders" onClick={() => setMobileOpen(false)}>
                Pesanan Saya
              </Link>
              {isAdmin && (
                <Link href="/admin" onClick={() => setMobileOpen(false)}>
                  Admin Dashboard
                </Link>
              )}
              <button
                type="button"
                style={{ textAlign: 'left' }}
                onClick={() => {
                  setMobileOpen(false);
                  void handleSignOut();
                }}
              >
                Sign Out ({displayName})
              </button>
            </>
          ) : (
            <>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <Link
                  href="/auth/signin"
                  className={styles.signInBtn}
                  onClick={() => setMobileOpen(false)}
                >
                  Sign In
                </Link>
                <Link
                  href="/auth/signup"
                  className={styles.signUpBtn}
                  onClick={() => setMobileOpen(false)}
                >
                  Sign Up
                </Link>
              </div>
            </>
          )}
        </nav>
      )}
      </header>

      {/* Customer Inbox Slide-Over Drawer */}
      <div
        className={`${styles.drawerBackdrop} ${
          inboxOpen ? styles.drawerBackdropOpen : ''
        }`}
        role="dialog"
        aria-modal="true"
        aria-hidden={!inboxOpen}
        aria-label="Inbox Pesan Saya"
        onClick={() => setInboxOpen(false)}
      >
        <aside className={styles.drawerPanel} onClick={(e) => e.stopPropagation()}>
          <div className={styles.drawerHeader}>
            <h2 className={styles.drawerTitle}>Pesan Saya ({inquiries.length})</h2>
            <button
              type="button"
              className={styles.drawerCloseBtn}
              aria-label="Tutup inbox"
              onClick={() => setInboxOpen(false)}
            >
              <X size={18} />
            </button>
          </div>

          <div className={styles.drawerBody}>
            {inboxLoading && inquiries.length === 0 ? (
              <div className={styles.drawerEmpty}>
                <p>Memuat pesan Anda...</p>
              </div>
            ) : inboxError ? (
              <div className={styles.drawerEmpty}>
                <p style={{ color: '#a43737', fontWeight: 600 }}>{inboxError}</p>
              </div>
            ) : inquiries.length === 0 ? (
              <div className={styles.drawerEmpty}>
                <p>Belum ada pesan yang dikirim melalui Get In Touch.</p>
                <p style={{ marginTop: 8 }}>
                  Tanyakan kebutuhan buket atau konsultasi pesanan Anda di bagian Hubungi Kami.
                </p>
              </div>
            ) : (
              <div className={styles.inboxList}>
                {inquiries.map((item) => (
                  <article key={item.id} className={styles.inboxCard}>
                    <div className={styles.inboxCardTop}>
                      <span className={styles.inboxTopic}>{item.topic}</span>
                      <span
                        className={
                          item.adminReply
                            ? styles.inboxRepliedPill
                            : styles.inboxWaitingPill
                        }
                      >
                        {item.adminReply ? 'Dibalas Admin' : 'Menunggu Balasan'}
                      </span>
                    </div>
                    <span className={styles.inboxDate}>
                      {formatDate(item.createdAt)}
                    </span>
                    <p className={styles.inboxQuestion}>{item.message}</p>

                    {item.adminReply && (
                      <div className={styles.inboxReplyBox}>
                        <div className={styles.inboxReplyHeader}>
                          <span>Balasan RawFlower Atelier</span>
                          {item.repliedAt && (
                            <span className={styles.inboxDate}>
                              {formatDate(item.repliedAt)}
                            </span>
                          )}
                        </div>
                        <p className={styles.inboxReplyText}>{item.adminReply}</p>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>

          <div className={styles.drawerFooter}>
            <Link
              href="/#contact"
              className={styles.btnSolid}
              style={{ width: '100%' }}
              onClick={() => setInboxOpen(false)}
            >
              Kirim Pertanyaan Baru
            </Link>
          </div>
        </aside>
      </div>
    </>
  );
}

export function CartDrawer() {
  const { items, total, itemCount, isDrawerOpen, closeDrawer, updateQuantity, removeItem } =
    useCart();

  useEffect(() => {
    if (!isDrawerOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeDrawer();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isDrawerOpen, closeDrawer]);

  return (
    <div
      className={`${styles.drawerBackdrop} ${
        isDrawerOpen ? styles.drawerBackdropOpen : ''
      }`}
      role="dialog"
      aria-modal="true"
      aria-hidden={!isDrawerOpen}
      aria-label="Shopping Cart"
      onClick={closeDrawer}
    >
      <aside className={styles.drawerPanel} onClick={(e) => e.stopPropagation()}>
        <div className={styles.drawerHeader}>
          <h2 className={styles.drawerTitle}>Cart ({itemCount})</h2>
          <button
            type="button"
            className={styles.drawerCloseBtn}
            aria-label="Close cart drawer"
            onClick={closeDrawer}
          >
            <X size={18} />
          </button>
        </div>

        <div className={styles.drawerBody}>
          {items.length === 0 ? (
            <div className={styles.drawerEmpty}>
              <p>Keranjang belanja Anda masih kosong.</p>
              <p style={{ marginTop: 8 }}>
                Yuk pilih buket favorit atau rangkai Custom Bouquet!
              </p>
            </div>
          ) : (
            items.map((item, idx) => (
              <div
                key={item.id}
                className={styles.drawerItem}
                style={{ transitionDelay: isDrawerOpen ? `${Math.min(idx, 5) * 45}ms` : '0ms' }}
              >
                <img
                  src={item.imageUrl || '/logo.webp'}
                  alt={item.name}
                  className={styles.drawerItemImg}
                />
                <div>
                  <div className={styles.drawerItemTop}>
                    <div>
                      <p className={styles.drawerItemName}>{item.name}</p>
                      <p className={styles.drawerItemMeta}>
                        {item.kind === 'custom_bouquet'
                          ? `Custom Bouquet (${item.customItems?.length ?? 0} item)`
                          : item.selectedColorName || 'Bouquet fresh'}
                      </p>
                    </div>
                    <button
                      type="button"
                      className={styles.drawerRemoveBtn}
                      aria-label={`Remove ${item.name}`}
                      onClick={() => void removeItem(item.id)}
                    >
                      <X size={12} />
                    </button>
                  </div>

                  <div className={styles.drawerItemBottom}>
                    <span className={styles.drawerItemPrice}>
                      {formatCurrency(item.unitPrice)}
                    </span>
                    <div className={styles.qtyStepper}>
                      <button
                        type="button"
                        className={styles.qtyBtn}
                        aria-label="Decrease quantity"
                        onClick={() =>
                          void updateQuantity(item.id, item.quantity - 1)
                        }
                      >
                        −
                      </button>
                      <span className={styles.qtyVal}>{item.quantity}</span>
                      <button
                        type="button"
                        className={styles.qtyBtn}
                        aria-label="Increase quantity"
                        onClick={() =>
                          void updateQuantity(item.id, item.quantity + 1)
                        }
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className={styles.drawerFooter}>
          <div className={styles.drawerTotalRow}>
            <span>Total</span>
            <span>{formatCurrency(total)}</span>
          </div>
          <div className={styles.drawerActions}>
            <Link
              href="/shop"
              className={styles.btnOutline}
              onClick={closeDrawer}
            >
              Continue Shopping
            </Link>
            <Link
              href={items.length > 0 ? '/checkout' : '/cart'}
              className={styles.btnSolid}
              onClick={closeDrawer}
            >
              Checkout
            </Link>
          </div>
        </div>
      </aside>
    </div>
  );
}

export function StorefrontShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AnnouncementBar />
      <StoreNavbar />
      {children}
      <StoreFooter />
      <CartDrawer />
    </>
  );
}
