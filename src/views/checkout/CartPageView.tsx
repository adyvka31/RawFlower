'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Flower2,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { ASSETS } from '@/config/assets';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { formatCurrency } from '@/lib/format';
import type { CartItem } from '@/models';
import { ScrollReveal } from '@/views/components/ScrollReveal';
import { StorefrontShell } from '@/views/components/StoreShell';
import styles from './CartPageView.module.css';

interface CartItemCardProps {
  item: CartItem;
  busy: boolean;
  onUpdateQuantity: (itemId: string, nextQty: number) => void;
  onRemoveItem: (itemId: string) => void;
}

function CartItemCard({
  item,
  busy,
  onUpdateQuantity,
  onRemoveItem,
}: CartItemCardProps) {
  const isCustom = item.kind === 'custom_bouquet';
  const itemHref = isCustom
    ? '/custom-bouquet'
    : `/shop/${item.productId || ''}`;

  return (
    <article
      className={`${styles.cartCard} ${busy ? styles.cartCardBusy : ''}`}
    >
      <Link href={itemHref} className={styles.thumbLink}>
        <img
          src={item.imageUrl || '/logo.webp'}
          alt={item.name}
          className={styles.thumbImg}
        />
      </Link>

      <div className={styles.itemBody}>
        <div className={styles.itemTopRow}>
          <div className={styles.itemMetaWrap}>
            <span className={styles.kindTag}>
              {isCustom ? 'Custom Bouquet Studio' : 'Curated Bouquet'}
            </span>
            <Link href={itemHref} className={styles.itemName}>
              {item.name}
            </Link>

            <div className={styles.variantChips}>
              {isCustom ? (
                <span className={styles.variantChip}>
                  {item.customItems?.length ?? 0} elemen pilihan
                </span>
              ) : (
                <span className={styles.variantChip}>
                  {item.selectedColorName || 'Standard Wrap'}
                </span>
              )}

              {(item.selectedAdditionalNames ?? []).map((extra) => (
                <span key={extra} className={styles.variantChip}>
                  + {extra}
                </span>
              ))}
            </div>
          </div>

          <button
            type="button"
            className={styles.removeBtn}
            aria-label={`Hapus ${item.name}`}
            disabled={busy}
            onClick={() => onRemoveItem(item.id)}
          >
            <Trash2 size={15} />
          </button>
        </div>

        <div className={styles.itemBottomRow}>
          <span className={styles.unitPriceText}>
            Harga satuan: {formatCurrency(item.unitPrice)}
          </span>

          <div className={styles.itemControlsRight}>
            <div className={styles.qtyStepper} aria-label={`Jumlah ${item.name}`}>
              <button
                type="button"
                className={styles.qtyBtn}
                aria-label="Kurangi jumlah"
                disabled={busy}
                onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
              >
                <Minus size={13} />
              </button>
              <span className={styles.qtyValue}>{item.quantity}</span>
              <button
                type="button"
                className={styles.qtyBtn}
                aria-label="Tambah jumlah"
                disabled={busy}
                onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
              >
                <Plus size={13} />
              </button>
            </div>

            <span className={styles.lineTotal}>
              {formatCurrency(item.unitPrice * item.quantity)}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}

interface CartStateCardProps {
  title: string;
  description: string;
  primaryHref: string;
  primaryLabel: string;
  secondaryHref?: string;
  secondaryLabel?: string;
}

function CartStateCard({
  title,
  description,
  primaryHref,
  primaryLabel,
  secondaryHref,
  secondaryLabel,
}: CartStateCardProps) {
  return (
    <div className={styles.stateCard}>
      <div className={styles.stateIconWrap} aria-hidden="true">
        <ShoppingBag size={24} />
      </div>
      <h2 className={styles.stateHeading}>{title}</h2>
      <p className={styles.stateCopy}>{description}</p>
      <div className={styles.stateActions}>
        <Link href={primaryHref} data-pos-btn className={styles.statePrimaryBtn}>
          <span>{primaryLabel}</span>
          <ArrowRight size={14} />
        </Link>
        {secondaryHref && secondaryLabel && (
          <Link href={secondaryHref} data-pos-btn className={styles.stateSecondaryBtn}>
            <span>{secondaryLabel}</span>
          </Link>
        )}
      </div>
    </div>
  );
}

export function CartPageView() {
  const { user } = useAuth();
  const {
    items,
    total,
    itemCount,
    loading,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  const [busyItemId, setBusyItemId] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const handleUpdateQuantity = async (itemId: string, nextQty: number) => {
    setBusyItemId(itemId);
    await updateQuantity(itemId, nextQty);
    setBusyItemId(null);
  };

  const handleRemoveItem = async (itemId: string) => {
    setBusyItemId(itemId);
    await removeItem(itemId);
    setBusyItemId(null);
  };

  const handleClearCart = async () => {
    await clearCart();
    setConfirmClear(false);
  };

  return (
    <StorefrontShell>
      <div className={styles.cartShell}>
        <Image
          src={ASSETS.textures.parchmentBg.image}
          alt=""
          aria-hidden="true"
          sizes="100vw"
          className={styles.cartBgTexture}
        />

        <main id="main-content" className={`container ${styles.cartContainer}`}>
          {/* Breadcrumb Bar */}
          <ScrollReveal staggerIndex={0}>
            <nav className={styles.breadcrumbBar} aria-label="Breadcrumb">
              <div className={styles.breadcrumbs}>
                <Link href="/" className={styles.crumbLink}>
                  Home
                </Link>
                <span aria-hidden="true">/</span>
                <Link href="/shop" className={styles.crumbLink}>
                  Shop
                </Link>
                <span aria-hidden="true">/</span>
                <span className={styles.crumbCurrent}>Shopping Cart</span>
              </div>

              <Link href="/shop" className={styles.backLink}>
                <ArrowLeft size={14} />
                <span>Lanjut Belanja</span>
              </Link>
            </nav>
          </ScrollReveal>

          {/* Editorial Header */}
          <ScrollReveal staggerIndex={1}>
            <header className={styles.headerRow}>
              <div>
                <p className={styles.eyebrow}>RawFlower Order Bag</p>
                <div className={styles.titleRow}>
                  <h1 className={styles.pageTitle}>
                    Shopping{' '}
                    <span className={styles.pageTitleItalic}>Cart</span>
                  </h1>
                  {user && items.length > 0 && (
                    <span className={styles.countPill}>{itemCount} Buket</span>
                  )}
                </div>
              </div>

              {user && items.length > 0 && (
                <div className={styles.clearControls}>
                  {confirmClear ? (
                    <>
                      <button
                        type="button"
                        className={styles.clearBtn}
                        onClick={() => void handleClearCart()}
                      >
                        <Trash2 size={13} />
                        <span>Ya, Kosongkan</span>
                      </button>
                      <button
                        type="button"
                        className={styles.cancelClearBtn}
                        onClick={() => setConfirmClear(false)}
                      >
                        Batal
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className={styles.clearBtn}
                      onClick={() => setConfirmClear(true)}
                    >
                      <Trash2 size={13} />
                      <span>Kosongkan Keranjang</span>
                    </button>
                  )}
                </div>
              )}
            </header>
          </ScrollReveal>

          {!user ? (
            <ScrollReveal staggerIndex={2}>
              <CartStateCard
                title="Masuk untuk Melihat Keranjang Anda"
                description="Simpan rangkaian buket pilihan dan lanjutkan checkout dengan mudah setelah masuk ke akun RawFlower Anda."
                primaryHref="/auth/signin"
                primaryLabel="Sign In"
                secondaryHref="/shop"
                secondaryLabel="Jelajahi Koleksi"
              />
            </ScrollReveal>
          ) : loading && items.length === 0 ? (
            <ScrollReveal staggerIndex={2}>
              <div className={styles.stateCard}>
                <p className={styles.stateCopy} style={{ marginBottom: 0 }}>
                  Memuat keranjang belanja Anda...
                </p>
              </div>
            </ScrollReveal>
          ) : items.length === 0 ? (
            <ScrollReveal staggerIndex={2}>
              <CartStateCard
                title="Keranjang Belanja Masih Kosong"
                description="Belum ada buket yang ditambahkan. Jelajahi koleksi bunga segar kurasi kami atau rancang buket spesial di Custom Studio."
                primaryHref="/shop"
                primaryLabel="Explore Bouquets"
                secondaryHref="/custom-bouquet"
                secondaryLabel="Custom Studio"
              />
            </ScrollReveal>
          ) : (
            <section className={styles.cartGrid}>
              <div className={styles.itemsList}>
                {items.map((item, idx) => (
                  <ScrollReveal
                    key={item.id}
                    staggerIndex={Math.min(idx + 1, 5)}
                  >
                    <CartItemCard
                      item={item}
                      busy={busyItemId === item.id}
                      onUpdateQuantity={(id, qty) =>
                        void handleUpdateQuantity(id, qty)
                      }
                      onRemoveItem={(id) => void handleRemoveItem(id)}
                    />
                  </ScrollReveal>
                ))}
              </div>

              <div className={styles.summaryColumn}>
                <ScrollReveal staggerIndex={2}>
                  <aside className={styles.summaryCard}>
                    <Image
                      src={ASSETS.textures.popularCardFrame.image}
                      alt=""
                      aria-hidden="true"
                      sizes="(max-width: 960px) 92vw, 420px"
                      className={styles.summaryFrameBg}
                    />

                    <div className={styles.summaryInner}>
                      <h2 className={styles.summaryTitle}>Order Summary</h2>

                      <div className={styles.summaryLines}>
                        <div className={styles.summaryRow}>
                          <span>Subtotal ({itemCount} buket)</span>
                          <span>{formatCurrency(total)}</span>
                        </div>
                        <div className={styles.summaryRow}>
                          <span>Kartu Ucapan Personal</span>
                          <span className={styles.summaryFreeTag}>Gratis</span>
                        </div>
                        <div className={styles.summaryRow}>
                          <span>Atelier Wrapping Care</span>
                          <span className={styles.summaryFreeTag}>Termasuk</span>
                        </div>
                      </div>

                      <div className={styles.summaryDivider} aria-hidden="true" />

                      <div className={styles.grandRow}>
                        <span className={styles.grandLabel}>Estimasi Total</span>
                        <span className={styles.grandValue}>
                          {formatCurrency(total)}
                        </span>
                      </div>

                      <div className={styles.summaryActions}>
                        <Link
                          href="/checkout"
                          data-pos-btn
                          className={styles.checkoutBtn}
                        >
                          <span>Proceed to Checkout</span>
                          <ArrowRight size={14} />
                        </Link>
                        <Link
                          href="/custom-bouquet"
                          data-pos-btn
                          className={styles.studioBtn}
                        >
                          <span>+ Rangkai Custom Bouquet</span>
                        </Link>
                      </div>

                      <div className={styles.trustStrip}>
                        <div className={styles.trustItem}>
                          <Flower2 size={14} className={styles.trustIcon} />
                          <span>Dirangkai segar pada hari pengiriman</span>
                        </div>
                        <div className={styles.trustItem}>
                          <Sparkles size={14} className={styles.trustIcon} />
                          <span>Gratis kartu ucapan cetak di checkout</span>
                        </div>
                        <div className={styles.trustItem}>
                          <ShieldCheck size={14} className={styles.trustIcon} />
                          <span>Pembayaran terverifikasi &amp; aman</span>
                        </div>
                      </div>
                    </div>
                  </aside>
                </ScrollReveal>
              </div>
            </section>
          )}
        </main>
      </div>
    </StorefrontShell>
  );
}
