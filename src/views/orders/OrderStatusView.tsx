'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  CreditCard,
  ExternalLink,
  Flower2,
  Lock,
  MapPin,
  PackageCheck,
  Printer,
  Sparkles,
  Truck,
} from 'lucide-react';
import { ASSETS } from '@/config/assets';
import { useAuth } from '@/context/AuthContext';
import { formatCurrency } from '@/lib/format';
import type { Order, OrderStatus } from '@/models';
import { ScrollReveal } from '@/views/components/ScrollReveal';
import { StorefrontShell } from '@/views/components/StoreShell';
import styles from './OrderViews.module.css';

interface OrderStepMeta {
  key: string;
  label: string;
  caption: string;
  matches: OrderStatus[];
  icon: 'ordered' | 'preparing' | 'shipping' | 'delivered';
}

const STEPS: OrderStepMeta[] = [
  {
    key: 'ordered',
    label: 'Ordered',
    caption: 'Pesanan & pembayaran diterima',
    matches: ['pending', 'paid'],
    icon: 'ordered',
  },
  {
    key: 'processing',
    label: 'Processing',
    caption: 'Florist merangkai buket segar',
    matches: ['preparing'],
    icon: 'preparing',
  },
  {
    key: 'shipped',
    label: 'Shipped',
    caption: 'Kurir mengantar ke lokasi',
    matches: ['shipping'],
    icon: 'shipping',
  },
  {
    key: 'delivered',
    label: 'Delivered',
    caption: 'Buket tiba di tangan penerima',
    matches: ['delivered'],
    icon: 'delivered',
  },
];

function getGreetingCopy(status?: OrderStatus): {
  eyebrow: string;
  titleStart: string;
  titleItalic: string;
  subtitle: string;
} {
  switch (status) {
    case 'delivered':
      return {
        eyebrow: 'Order Delivered · Enjoy Your Blooms',
        titleStart: 'Ding dong! Your ',
        titleItalic: 'bouquet has arrived.',
        subtitle:
          'Semoga rangkaian bunga dari RawFlower menghadirkan kehangatan dan kebahagiaan hari ini.',
      };
    case 'shipping':
      return {
        eyebrow: 'Out For Delivery',
        titleStart: 'On the way! Your ',
        titleItalic: 'blooms are travelling.',
        subtitle:
          'Kurir kami sedang dalam perjalanan mengantarkan buket Anda dengan aman.',
      };
    case 'preparing':
      return {
        eyebrow: 'Handcrafted In Atelier',
        titleStart: 'Handcrafting your ',
        titleItalic: 'fresh blooms.',
        subtitle:
          'Tim florist kami sedang merangkai setiap tangkai bunga sesuai pesanan Anda.',
      };
    default:
      return {
        eyebrow: 'Order Confirmed · RawFlower Atelier',
        titleStart: 'Thank you! ',
        titleItalic: 'Your order has been received.',
        subtitle:
          'Pembayaran Anda telah tercatat. Kami segera menyiapkan rangkaian bunga terbaik untuk orang terkasih Anda.',
      };
  }
}

function StepIcon({ kind }: { kind: OrderStepMeta['icon'] }) {
  switch (kind) {
    case 'preparing':
      return <Sparkles size={17} />;
    case 'shipping':
      return <Truck size={17} />;
    case 'delivered':
      return <PackageCheck size={17} />;
    default:
      return <Check size={17} strokeWidth={2.5} />;
  }
}

export function OrderStatusView({ orderId }: { orderId: string }) {
  const { user, loading: authLoading, isAdmin } = useAuth();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState(false);

  useEffect(() => {
    if (authLoading || !user) return;

    let active = true;
    void import('@/controllers/Checkout.controller').then(
      async ({ CheckoutController }) => {
        const res = await CheckoutController.getOrderStatus(orderId);
        if (!active) return;
        if (res.success && res.data) {
          setOrder(res.data);
        }
        setLoading(false);
      }
    );
    return () => {
      active = false;
    };
  }, [orderId, user, authLoading]);

  const currentStatus: OrderStatus = order?.status ?? 'paid';
  const activeStepIndex = Math.max(
    0,
    STEPS.findIndex((s) => s.matches.includes(currentStatus))
  );
  const progressPercent = (activeStepIndex / (STEPS.length - 1)) * 100;

  const greeting = getGreetingCopy(currentStatus);
  const displayItems = order?.items?.length
    ? order.items
    : [
        {
          id: 'sample-order-item',
          kind: 'product' as const,
          name: 'Sunny Flower Bouquet',
          imageUrl: '/logo.webp',
          unitPrice: order?.subtotal ?? 350000,
          quantity: 1,
          selectedColorName: 'Brown Scrap Bouquet',
        },
      ];
  const totalQty = displayItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleCopyId = async () => {
    try {
      await navigator.clipboard.writeText(order?.id ?? orderId);
      setCopiedId(true);
      window.setTimeout(() => setCopiedId(false), 2000);
    } catch {
      // Ignore clipboard restrictions
    }
  };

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
                <Link href="/shop" className={styles.crumbLink}>
                  Shop
                </Link>
                <span aria-hidden="true">/</span>
                <Link href="/orders" className={styles.crumbLink}>
                  Pesanan Saya
                </Link>
                <span aria-hidden="true">/</span>
                <span className={styles.crumbCurrent}>Status Pesanan</span>
              </div>

              <button
                type="button"
                className={styles.copyChipBtn}
                onClick={() => void handleCopyId()}
              >
                {copiedId ? <Check size={12} /> : <Copy size={12} />}
                <span>
                  {copiedId ? 'Order ID Disalin' : `ID: ${order?.id ?? orderId}`}
                </span>
              </button>
            </nav>
          </ScrollReveal>

          {/* Celebratory Hero Banner */}
          <ScrollReveal staggerIndex={0}>
            <header className={styles.statusHero}>
              <span className={styles.celebrationPill}>
                <Flower2 size={13} />
                <span>{greeting.eyebrow}</span>
              </span>
              <h1 className={styles.statusHeroTitle}>
                {greeting.titleStart}
                <span className={styles.pageTitleItalic}>
                  {greeting.titleItalic}
                </span>
              </h1>
              <p className={styles.statusHeroSubtitle}>{greeting.subtitle}</p>
            </header>
          </ScrollReveal>

          {/* 4-Step Progress Tracker Card */}
          <ScrollReveal staggerIndex={1}>
            <section
              className={styles.trackerCard}
              aria-label="Progress status pesanan"
            >
              <div className={styles.tracker}>
                <div className={styles.trackerTrack} aria-hidden="true">
                  <div
                    className={styles.trackerFill}
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>

                {STEPS.map((step, idx) => {
                  const completed = idx <= activeStepIndex;
                  const isCurrent = idx === activeStepIndex;
                  return (
                    <div key={step.key} className={styles.stepItem}>
                      <span
                        className={`${styles.stepCircle} ${
                          completed ? styles.stepCircleActive : ''
                        } ${isCurrent ? styles.stepCircleCurrent : ''}`}
                      >
                        <StepIcon kind={step.icon} />
                      </span>
                      <span className={styles.stepLabel}>{step.label}</span>
                      <span className={styles.stepCaption}>{step.caption}</span>
                    </div>
                  );
                })}
              </div>
            </section>
          </ScrollReveal>

          {authLoading || (Boolean(user) && loading) ? (
            <ScrollReveal staggerIndex={2}>
              <div className={styles.loadingCard}>
                <div className={styles.loadingPulse} aria-hidden="true" />
                <p className={styles.loadingText}>
                  Memuat detail resi pesanan Anda...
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
                  Masuk untuk Melihat Status Pesanan
                </h2>
                <p className={styles.stateCopy}>
                  Silakan masuk ke akun RawFlower Anda untuk melacak status
                  pengiriman dan rincian pesanan.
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
                </div>
              </div>
            </ScrollReveal>
          ) : order && order.userId !== user.uid && !isAdmin ? (
            <ScrollReveal staggerIndex={2}>
              <div className={styles.stateCard}>
                <div className={styles.stateIconWrap} aria-hidden="true">
                  <Lock size={24} />
                </div>
                <h2 className={styles.stateHeading}>Akses Pesanan Dibatasi</h2>
                <p className={styles.stateCopy}>
                  Pesanan ini terdaftar pada akun lain. Silakan buka halaman
                  Pesanan Saya untuk melihat riwayat pembelian Anda.
                </p>
                <div className={styles.stateActions}>
                  <Link
                    href="/orders"
                    data-pos-btn
                    className={styles.primaryActionLink}
                  >
                    <span>Pesanan Saya</span>
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </ScrollReveal>
          ) : (
            <ScrollReveal staggerIndex={2}>
              <section className={styles.receiptCard}>
                <div className={styles.envelopeStripe} aria-hidden="true" />
                <Image
                  src={ASSETS.textures.popularCardFrame.image}
                  alt=""
                  aria-hidden="true"
                  sizes="(max-width: 960px) 92vw, 880px"
                  className={styles.receiptFrameBg}
                />

                <div className={styles.receiptInner}>
                  <div className={styles.receiptHeader}>
                    <div>
                      <p className={styles.cardStepEyebrow}>
                        Atelier Official Receipt
                      </p>
                      <h2 className={styles.receiptHeading}>
                        Rincian Pesanan ({totalQty} Item)
                      </h2>
                    </div>

                    <button
                      type="button"
                      className={styles.copyOutlineBtn}
                      onClick={() => window.print()}
                    >
                      <Printer size={13} />
                      <span>Cetak Resi</span>
                    </button>
                  </div>

                  {/* Ordered Items */}
                  <div className={styles.receiptItemsList}>
                    {displayItems.map((item) => {
                      const isCustom = item.kind === 'custom_bouquet';
                      return (
                        <div key={item.id} className={styles.receiptItemRow}>
                          <img
                            src={item.imageUrl || '/logo.webp'}
                            alt={item.name}
                            className={styles.receiptPhoto}
                          />
                          <div className={styles.receiptItemInfo}>
                            <span className={styles.receiptKindTag}>
                              {isCustom
                                ? 'Custom Bouquet Studio'
                                : 'Curated Bouquet'}
                            </span>
                            <h3 className={styles.receiptItemTitle}>
                              {item.name}
                            </h3>
                            <div className={styles.receiptChips}>
                              <span className={styles.receiptChip}>
                                Qty: {item.quantity}
                              </span>
                              <span className={styles.receiptChip}>
                                {isCustom
                                  ? `${item.customItems?.length ?? 0} elemen`
                                  : item.selectedColorName || 'Standard Wrap'}
                              </span>
                              {(item.selectedAdditionalNames ?? []).map((ex) => (
                                <span key={ex} className={styles.receiptChip}>
                                  + {ex}
                                </span>
                              ))}
                            </div>
                          </div>
                          <span className={styles.receiptItemPrice}>
                            {formatCurrency(item.unitPrice * item.quantity)}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Shipping & Payment Grid */}
                  <div className={styles.receiptMiddle}>
                    <div className={styles.receiptInfoBlock}>
                      <h3 className={styles.middleHeading}>
                        <MapPin size={15} />
                        <span>Shipping Address</span>
                      </h3>
                      <p className={styles.addressLines}>
                        <strong>
                          {order?.address.recipientName ?? 'Customer RawFlower'}
                        </strong>
                        <br />
                        {order?.address.phone ?? '+62 812-3456-7890'}
                        <br />
                        {order?.address.street ?? 'Jl. Kemang Raya No. 12'}
                        <br />
                        {order?.address.city ?? 'Jakarta Selatan'}{' '}
                        {order?.address.postalCode ?? '12730'}
                      </p>
                      {order?.address.notes && (
                        <p className={styles.giftNoteBox}>
                          <strong>Kartu Ucapan / Catatan:</strong>{' '}
                          {order.address.notes}
                        </p>
                      )}
                    </div>

                    <div className={styles.receiptInfoBlock}>
                      <h3 className={styles.middleHeading}>
                        <CreditCard size={15} />
                        <span>Payment &amp; Delivery</span>
                      </h3>
                      <div className={styles.costLines}>
                        <div className={styles.costRow}>
                          <span>Metode Pembayaran</span>
                          <strong>
                            {order?.paymentMethod.provider ?? 'Bank BCA'}
                          </strong>
                        </div>
                        <div className={styles.costRow}>
                          <span>Kurir Pengiriman</span>
                          <strong>
                            {order?.shipping.courier ?? 'RawFlower Express'}
                          </strong>
                        </div>
                        {order?.trackingNumber && (
                          <div className={styles.costRow}>
                            <span>Nomor Resi</span>
                            <strong>{order.trackingNumber}</strong>
                          </div>
                        )}
                        <div className={styles.costRow}>
                          <span>Subtotal Produk</span>
                          <span>
                            {formatCurrency(order?.subtotal ?? 350000)}
                          </span>
                        </div>
                        <div className={styles.costRow}>
                          <span>Ongkos Kirim</span>
                          <span>
                            {formatCurrency(order?.shippingCost ?? 10000)}
                          </span>
                        </div>
                      </div>

                      {order?.paymentProofUrl && (
                        <a
                          href={order.paymentProofUrl}
                          target="_blank"
                          rel="noreferrer"
                          className={styles.proofLink}
                        >
                          <span>Lihat Bukti Pembayaran</span>
                          <ExternalLink size={12} />
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Grand Total & Action CTAs */}
                  <div className={styles.receiptBottom}>
                    <div>
                      <p className={styles.totalCaption}>
                        Total Dibayarkan ({totalQty} Item)
                      </p>
                      <p className={styles.totalAmount}>
                        {formatCurrency(order?.totalAmount ?? 360000)}
                      </p>
                    </div>

                    <div className={styles.receiptActions}>
                      <Link
                        href="/orders"
                        data-pos-btn
                        className={styles.secondaryActionLink}
                      >
                        <span>Riwayat Pesanan</span>
                      </Link>
                      <Link
                        href="/shop"
                        data-pos-btn
                        className={styles.primaryActionLink}
                      >
                        <span>Lanjut Belanja</span>
                        <ArrowRight size={14} />
                      </Link>
                    </div>
                  </div>
                </div>
              </section>
            </ScrollReveal>
          )}
        </main>
      </div>
    </StorefrontShell>
  );
}
