'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type MouseEvent } from 'react';
import {
  ChevronDown,
  Heart,
  Menu,
  ShoppingCart,
  X,
} from 'lucide-react';
import { ASSETS } from '@/config/assets';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { formatCurrency } from '@/lib/format';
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
            <div className={`${styles.userMenu} ${styles.desktopOnly}`}>
              <button
                type="button"
                className={styles.userBadge}
                onClick={() => setUserMenuOpen((prev) => !prev)}
              >
                <span className={styles.avatarCircle}>{initials || 'RF'}</span>
                <span className={styles.userName}>{displayName}</span>
                <ChevronDown size={14} />
              </button>

              {userMenuOpen && (
                <div className={styles.userDropdown}>
                  <Link
                    href="/shop"
                    className={styles.dropdownItem}
                    onClick={() => setUserMenuOpen(false)}
                  >
                    Shop Collection
                  </Link>
                  <Link
                    href="/custom-bouquet"
                    className={styles.dropdownItem}
                    onClick={() => setUserMenuOpen(false)}
                  >
                    Custom Bouquet Studio
                  </Link>
                  <Link
                    href="/blog"
                    className={styles.dropdownItem}
                    onClick={() => setUserMenuOpen(false)}
                  >
                    Blog & Stories
                  </Link>
                  <Link
                    href="/cart"
                    className={styles.dropdownItem}
                    onClick={() => setUserMenuOpen(false)}
                  >
                    Shopping Cart ({itemCount})
                  </Link>
                  <Link
                    href="/orders"
                    className={styles.dropdownItem}
                    onClick={() => setUserMenuOpen(false)}
                  >
                    Pesanan Saya
                  </Link>
                  {isAdmin && (
                    <Link
                      href="/admin"
                      className={styles.dropdownItem}
                      onClick={() => setUserMenuOpen(false)}
                    >
                      Admin Dashboard
                    </Link>
                  )}
                  <button
                    type="button"
                    className={styles.dropdownItem}
                    onClick={handleSignOut}
                  >
                    Sign Out
                  </button>
                </div>
              )}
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
