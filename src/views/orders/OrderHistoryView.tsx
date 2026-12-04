'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CreditCard,
  Lock,
  Package,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { ASSETS } from '@/config/assets';
import { useAuth } from '@/context/AuthContext';
import { formatCurrency, formatDate } from '@/lib/format';
import type { Order, OrderStatus } from '@/models';
import { ScrollReveal } from '@/views/components/ScrollReveal';
import { StorefrontShell } from '@/views/components/StoreShell';
import styles from './OrderViews.module.css';

type StatusFilter = 'all' | 'pending' | 'active' | 'delivered';

const STATUS_FILTERS: Array<{ id: StatusFilter; label: string }> = [
  { id: 'all', label: 'Semua Pesanan' },
  { id: 'pending', label: 'Menunggu Bayar' },
  { id: 'active', label: 'Diproses & Dikirim' },
  { id: 'delivered', label: 'Selesai' },
];

const STATUS_META: Record<
  OrderStatus,
  { label: string; tone: 'pending' | 'paid' | 'progress' | 'delivered' | 'cancelled' }
> = {
  pending: { label: 'Menunggu Pembayaran', tone: 'pending' },
  paid: { label: 'Sudah Dibayar', tone: 'paid' },
  preparing: { label: 'Sedang Dirangkai', tone: 'progress' },
  shipping: { label: 'Dalam Pengiriman', tone: 'progress' },
  delivered: { label: 'Terkirim', tone: 'delivered' },
  cancelled: { label: 'Dibatalkan', tone: 'cancelled' },
};

export function OrderHistoryView() {
  const { user, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<StatusFilter>('all');

  useEffect(() => {
    if (authLoading || !user) return;

    let active = true;
    void import('@/controllers/Checkout.controller').then(
      async ({ CheckoutController }) => {
        const res = await CheckoutController.listUserOrders(user.uid);
        if (!active) return;
        if (res.success && res.data) {
          setOrders(res.data);
        }
        setLoading(false);
      }
    );

    return () => {
      active = false;
    };
  }, [user, authLoading]);

  const filteredOrders = useMemo(() => {
    if (filter === 'all') return orders;
    if (filter === 'pending') {
      return orders.filter((o) => o.status === 'pending');
    }
    if (filter === 'active') {
      return orders.filter((o) =>
        ['paid', 'preparing', 'shipping'].includes(o.status)
      );
    }
    return orders.filter((o) => o.status === 'delivered');
  }, [orders, filter]);

  return (
    <StorefrontShell>
      <div className={styles.orderShell}>
        <Image
          src={ASSETS.textures.parchmentBg.image}
          alt=""
          aria-hidden="true"
          sizes="100vw"
          className={styles.orderBgTexture}
        />

        <main id="main-content" className={`container ${styles.statusMainContainer}`}>
          <ScrollReveal staggerIndex={0}>
            <nav className={styles.breadcrumbBar} aria-label="Breadcrumb">
              <div className={styles.breadcrumbs}>
                <Link href="/" className={styles.crumbLink}>
                  Home
                </Link>
                <span aria-hidden="true">/</span>
                <span className={styles.crumbCurrent}>Pesanan Saya</span>
              </div>

              <Link href="/shop" className={styles.backLink}>
                <ArrowLeft size={14} />
                <span>Belanja Lagi</span>
              </Link>
            </nav>
          </ScrollReveal>

          <ScrollReveal staggerIndex={1}>
            <header className={styles.headerBlock}>
              <div>
                <p className={styles.eyebrow}>RawFlower Order History</p>
                <h1 className={styles.pageTitle}>
                  Riwayat{' '}
                  <span className={styles.pageTitleItalic}>Pesanan Saya</span>
                </h1>
              </div>

              {user && orders.length > 0 && (
                <span className={styles.countPill}>
                  {orders.length} Transaksi
                </span>
              )}
            </header>
          </ScrollReveal>

          {authLoading || (Boolean(user) && loading) ? (
            <ScrollReveal staggerIndex={2}>
              <div className={styles.loadingCard}>
                <div className={styles.loadingPulse} aria-hidden="true" />
                <p className={styles.loadingText}>
                  Memuat riwayat pesanan dan status pengiriman Anda...
                </p>
              </div>
            </ScrollReveal>
          ) : !user ? (
            <ScrollReveal staggerIndex={2}>
              <div className={styles.stateCard}>
                <div className={styles.stateIconWrap} aria-hidden="true">
                  <Lock size={24} />
                </div>
                <h2 className={styles.stateHeading}>
                  Masuk untuk Melihat Riwayat Pesanan
                </h2>
                <p className={styles.stateCopy}>
                  Riwayat pembelian, bukti pembayaran, dan pelacakan status
                  pengiriman tersedia setelah Anda masuk ke akun RawFlower.
                </p>
                <div className={styles.stateActions}>
                  <Link
                    href="/auth/signin"
                    data-pos-btn
                    className={styles.primaryActionLink}
                  >
                    <span>Sign In</span>
                    <ArrowRight size={14} />
                  </Link>
                  <Link
                    href="/shop"
                    data-pos-btn
                    className={styles.secondaryActionLink}
                  >
                    <span>Lihat Koleksi</span>
                  </Link>
                </div>
              </div>
            </ScrollReveal>
          ) : orders.length === 0 ? (
            <ScrollReveal staggerIndex={2}>
              <div className={styles.stateCard}>
                <div className={styles.stateIconWrap} aria-hidden="true">
                  <ShoppingBag size={24} />
                </div>
                <h2 className={styles.stateHeading}>
                  Belum Ada Riwayat Pembelian
                </h2>
                <p className={styles.stateCopy}>
                  Anda belum pernah melakukan pemesanan buket. Pilih rangkaian
                  bunga segar kami atau desain buket Anda sendiri di studio!
                </p>
                <div className={styles.stateActions}>
                  <Link
                    href="/shop"
                    data-pos-btn
                    className={styles.primaryActionLink}
                  >
                    <span>Explore Bouquets</span>
                    <ArrowRight size={14} />
                  </Link>
                  <Link
                    href="/custom-bouquet"
                    data-pos-btn
                    className={styles.secondaryActionLink}
                  >
                    <span>Custom Studio</span>
                  </Link>
                </div>
              </div>
            </ScrollReveal>
          ) : (
            <>
              <ScrollReveal staggerIndex={1}>
                <div
                  className={styles.historyFilterRow}
                  role="tablist"
                  aria-label="Filter status pesanan"
                >
                  {STATUS_FILTERS.map((tab) => {
                    const active = filter === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setFilter(tab.id)}
                        className={`${styles.historyFilterBtn} ${
                          active ? styles.historyFilterBtnActive : ''
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </ScrollReveal>

              {filteredOrders.length === 0 ? (
                <ScrollReveal staggerIndex={2}>
                  <div className={styles.stateCard}>
                    <div className={styles.stateIconWrap} aria-hidden="true">
                      <Package size={24} />
                    </div>
                    <h2 className={styles.stateHeading}>
                      Tidak Ada Pesanan di Kategori Ini
                    </h2>
                    <p className={styles.stateCopy}>
                      Coba pilih filter status lainnya untuk melihat pesanan Anda.
                    </p>
                  </div>
                </ScrollReveal>
              ) : (
                <div className={styles.historyList}>
                  {filteredOrders.map((order, idx) => {
                    const meta = STATUS_META[order.status] ?? STATUS_META.paid;
                    const primary = order.items[0];
                    const totalItems = order.items.reduce(
                      (sum, i) => sum + i.quantity,
                      0
                    );
                    const badgeClass =
                      meta.tone === 'pending'
                        ? styles.statusBadgePending
                        : meta.tone === 'delivered'
                          ? styles.statusBadgeDelivered
                          : meta.tone === 'cancelled'
                            ? styles.statusBadgeCancelled
                            : styles.statusBadgeProgress;

                    return (
                      <ScrollReveal
                        key={order.id}
                        staggerIndex={Math.min(idx + 1, 5)}
                      >
                        <article className={styles.historyCard}>
                          <div className={styles.historyCardTop}>
                            <div className={styles.historyIdGroup}>
                              <span className={styles.historyOrderId}>
                                Order #{order.id}
                              </span>
                              <span className={styles.historyDate}>
                                {formatDate(order.createdAt)}
                              </span>
                            </div>

                            <span
                              className={`${styles.statusBadge} ${badgeClass}`}
                            >
                              {meta.label}
                            </span>
                          </div>

                          <div className={styles.historyCardBody}>
                            <img
                              src={primary?.imageUrl || '/logo.webp'}
                              alt={primary?.name || 'Buket RawFlower'}
                              className={styles.historyThumb}
                            />

                            <div className={styles.historyMeta}>
                              <h2 className={styles.historyItemTitle}>
                                {primary?.name ?? 'RawFlower Bouquet'}
                                {order.items.length > 1
                                  ? ` + ${order.items.length - 1} produk lainnya`
                                  : ''}
                              </h2>
                              <p className={styles.historySubMeta}>
                                {totalItems} Buket · Kurir:{' '}
                                <strong>{order.shipping.courier}</strong>
                                {order.trackingNumber
                                  ? ` (Resi: ${order.trackingNumber})`
                                  : ''}{' '}
                                · {order.paymentMethod.provider}
                              </p>
                              <p className={styles.historyAddress}>
                                Penerima: {order.address.recipientName} —{' '}
                                {order.address.city}
                              </p>
                            </div>

                            <div className={styles.historyTotalBlock}>
                              <span className={styles.historyTotalLabel}>
                                Total Tagihan
                              </span>
                              <span className={styles.historyTotalValue}>
                                {formatCurrency(order.totalAmount)}
                              </span>
                            </div>
                          </div>

                          <div className={styles.historyCardFooter}>
                            {order.status === 'pending' ? (
                              <>
                                <Link
                                  href={`/orders/${order.id}`}
                                  data-pos-btn
                                  className={styles.secondaryActionLink}
                                >
                                  <span>Detail Pesanan</span>
                                </Link>
                                <Link
                                  href={`/payment/${order.id}`}
                                  data-pos-btn
                                  className={styles.primaryActionLink}
                                >
                                  <CreditCard size={14} />
                                  <span>Bayar Sekarang</span>
                                </Link>
                              </>
                            ) : (
                              <Link
                                href={`/orders/${order.id}`}
                                data-pos-btn
                                className={styles.primaryActionLink}
                              >
                                <Truck size={14} />
                                <span>Lacak Status Pengiriman</span>
                                <ArrowRight size={14} />
                              </Link>
                            )}
                          </div>
                        </article>
                      </ScrollReveal>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </StorefrontShell>
  );
}
