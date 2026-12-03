'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Flower2,
  Heart,
  Instagram,
  Menu,
  ShoppingCart,
  X,
} from 'lucide-react';
import { ASSETS } from '@/config/assets';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { formatCurrency } from '@/lib/format';
import styles from './StoreChrome.module.css';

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
                className={`${styles.navLink} ${pathname === '/' ? styles.navLinkActive : ''}`}
              >
                Home
              </Link>
              <Link href="/#about" className={styles.navLink}>
                About Us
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

        {/* Center: Circular Raw Flower Emblem */}
        <Link href="/" className={styles.logoLink} aria-label="Raw Flower Home">
          <Image
            src={ASSETS.brand.logo.image}
            alt={ASSETS.brand.logo.alt}
            width={56}
            height={56}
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
              <Link href="/auth/signup" className={styles.navLink}>
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>

      {mobileOpen && (
        <nav className={styles.mobileNavDrawer} aria-label="Mobile menu">
          <Link href="/" onClick={() => setMobileOpen(false)}>
            Home
          </Link>
          <Link href="/#about" onClick={() => setMobileOpen(false)}>
            About Us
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
              <Link href="/auth/signin" onClick={() => setMobileOpen(false)}>
                Sign In
              </Link>
              <Link href="/auth/signup" onClick={() => setMobileOpen(false)}>
                Sign Up
              </Link>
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

  if (!isDrawerOpen) return null;

  return (
    <div
      className={styles.drawerBackdrop}
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Cart"
      onClick={closeDrawer}
    >
      <aside className={styles.drawerPanel} onClick={(e) => e.stopPropagation()}>
        <div className={styles.drawerHeader}>
          <h2 className={styles.drawerTitle}>Cart ({itemCount})</h2>
          <button
            type="button"
            aria-label="Close cart drawer"
            onClick={closeDrawer}
          >
            <X size={20} />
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
            items.map((item) => (
              <div key={item.id} className={styles.drawerItem}>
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

export function StoreFooter() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className={styles.footer}>
      <div className="container">
        <h2 className={styles.footerHeadline}>Carry a Bouquet, Carry a Memory</h2>

        <div className={styles.footerGrid}>
          <div>
            <Image
              src={ASSETS.brand.logo.image}
              alt={ASSETS.brand.logo.alt}
              width={72}
              height={72}
            />
          </div>

          <div>
            <h3 className={styles.footerColTitle}>RAWFLOWER</h3>
            <ul className={styles.footerLinks}>
              <li>
                <Link href="/">Home</Link>
              </li>
              <li>
                <Link href="/#about">About Us</Link>
              </li>
              <li>
                <Link href="/shop">Shop</Link>
              </li>
              <li>
                <Link href="/blog">Blog</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className={styles.footerColTitle}>OUR SOCIAL MEDIA</h3>
            <div className={styles.socialRow}>
              <a
                href="https://instagram.com/rawflower.id"
                target="_blank"
                rel="noreferrer"
                className={styles.socialIcon}
                aria-label="Instagram Raw Flower"
              >
                <Instagram size={15} />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                className={styles.socialIcon}
                aria-label="Facebook Raw Flower"
              >
                <span style={{ fontSize: 13, fontWeight: 700 }}>f</span>
              </a>
            </div>
          </div>

          <div>
            <h3 className={styles.footerColTitle}>LET&apos;S TALK SHOP</h3>
            <p className={styles.newsletterCopy}>
              Question? Comments? Email Us!
            </p>
            <form className={styles.newsletterForm} onSubmit={handleSubscribe}>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                aria-label="Email newsletter"
                className={styles.newsletterInput}
              />
              <button
                type="submit"
                className={styles.newsletterSubmit}
                aria-label="Submit email"
              >
                <ArrowRight size={14} />
              </button>
            </form>
            {subscribed && (
              <p className={styles.newsletterMsg}>
                Terima kasih! Pesan Anda telah kami catat.
              </p>
            )}
          </div>
        </div>
      </div>

      <div className={styles.footerBottomBar}>
        <div className={`container ${styles.footerBottomInner}`}>
          <div className={styles.legalLinks}>
            <Link href="/shop">TERMS OF SERVICE</Link>
            <Link href="/blog">PRIVACY POLICY</Link>
          </div>
          <Flower2 size={18} strokeWidth={1.6} />
          <span aria-hidden="true" />
        </div>
      </div>
    </footer>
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
