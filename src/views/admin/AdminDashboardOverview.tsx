'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Clock,
  DollarSign,
  Flower2,
  Images,
  Layers,
  Mail,
  MessageSquareQuote,
  Package,
  Palette,
  RefreshCw,
  ShoppingBag,
  Star,
  Users,
} from 'lucide-react';
import { BlogController } from '@/controllers/Blog.controller';
import { CategoryController } from '@/controllers/Category.controller';
import { ColorController } from '@/controllers/Color.controller';
import { CustomBouquetController } from '@/controllers/CustomBouquet.controller';
import { InquiryController } from '@/controllers/Inquiry.controller';
import { ProductController } from '@/controllers/Product.controller';
import { SliderController } from '@/controllers/Slider.controller';
import { TestimonialController } from '@/controllers/Testimonial.controller';
import { UserController } from '@/controllers/User.controller';
import { formatCurrency, formatDate } from '@/lib/format';
import { OrderModel, type Order, type OrderStatus, type Product, type User } from '@/models';
import { seedDefaultStorefrontData } from '@/services/seedStorefront';
import styles from './AdminViews.module.css';

type ChartRange = '7d' | '30d' | 'all';

interface DashboardMetrics {
  productsCount: number;
  featuredProductsCount: number;
  categoriesCount: number;
  colorsCount: number;
  slidersCount: number;
  activeSlidersCount: number;
  blogsCount: number;
  publishedBlogsCount: number;
  customItemsCount: number;
  testimonialsCount: number;
  unreadInquiriesCount: number;
  inquiriesCount: number;
  users: User[];
  products: Product[];
  orders: Order[];
}

const PAID_STATUSES: ReadonlyArray<OrderStatus> = [
  'paid',
  'preparing',
  'shipping',
  'delivered',
];

const STATUS_BADGE_CLASS: Record<OrderStatus, string> = {
  pending: styles.badgeOrange,
  paid: styles.badgeBrown,
  preparing: styles.badgeBrown,
  shipping: styles.badgeBrown,
  delivered: styles.badgeGreen,
  cancelled: styles.badgeRed,
};

function getInitials(name?: string): string {
  const cleaned = (name || 'RF').trim();
  const parts = cleaned.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
}

function buildDayKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function AdminDashboardOverview() {
  const [metrics, setMetrics] = useState<DashboardMetrics>({
    productsCount: 0,
    featuredProductsCount: 0,
    categoriesCount: 0,
    colorsCount: 0,
    slidersCount: 0,
    activeSlidersCount: 0,
    blogsCount: 0,
    publishedBlogsCount: 0,
    customItemsCount: 0,
    testimonialsCount: 0,
    unreadInquiriesCount: 0,
    inquiriesCount: 0,
    users: [],
    products: [],
    orders: [],
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [chartRange, setChartRange] = useState<ChartRange>('7d');
  const [hoveredBucketIndex, setHoveredBucketIndex] = useState<number | null>(null);

  const loadDashboard = async () => {
    setIsLoading(true);
    const [
      productsRes,
      categoriesRes,
      colorsRes,
      slidersRes,
      blogsRes,
      customRes,
      testimonialsRes,
      inquiriesRes,
      usersRes,
      ordersData,
    ] = await Promise.all([
      ProductController.listProducts(),
      CategoryController.listCategories(),
      ColorController.listColors(),
      SliderController.listSliders(),
      BlogController.listBlogs(false),
      CustomBouquetController.listAllCustomItems(),
      TestimonialController.listTestimonials(false),
      InquiryController.listInquiries(),
      UserController.listAllUsers(),
      OrderModel.findAll().catch(() => [] as Order[]),
    ]);

    const products = productsRes.data ?? [];
    const sliders = slidersRes.data ?? [];
    const blogs = blogsRes.data ?? [];
    const inquiries = inquiriesRes.data ?? [];
    const users = (usersRes.data ?? []).sort((a, b) =>
      (b.createdAt ?? '').localeCompare(a.createdAt ?? '')
    );
    const orders = [...ordersData].sort((a, b) =>
      (b.createdAt ?? '').localeCompare(a.createdAt ?? '')
    );

    setMetrics({
      productsCount: products.length,
      featuredProductsCount: products.filter((item) => item.isFeatured).length,
      categoriesCount: categoriesRes.data?.length ?? 0,
      colorsCount: colorsRes.data?.length ?? 0,
      slidersCount: sliders.length,
      activeSlidersCount: sliders.filter((item) => item.isActive).length,
      blogsCount: blogs.length,
      publishedBlogsCount: blogs.filter((item) => item.isPublished).length,
      customItemsCount: customRes.data?.length ?? 0,
      testimonialsCount: testimonialsRes.data?.length ?? 0,
      unreadInquiriesCount: inquiries.filter((item) => item.status === 'unread').length,
      inquiriesCount: inquiries.length,
      users,
      products,
      orders,
    });
    setIsLoading(false);
  };

  useEffect(() => {
    void loadDashboard();
    const handleSynced = () => {
      void loadDashboard();
    };
    window.addEventListener('rawflower:storefront-synced', handleSynced);
    return () => {
      window.removeEventListener('rawflower:storefront-synced', handleSynced);
    };
  }, []);

  const hasMissingSeedData =
    !isLoading &&
    (metrics.productsCount === 0 ||
      metrics.categoriesCount === 0 ||
      metrics.colorsCount === 0 ||
      metrics.slidersCount === 0 ||
      metrics.blogsCount === 0 ||
      metrics.customItemsCount === 0 ||
      metrics.testimonialsCount === 0);

  const handleSyncStorefrontDefaults = async () => {
    setIsSyncing(true);
    setSyncMessage(null);
    const res = await seedDefaultStorefrontData();
    if (res.totalInserted > 0) {
      setSyncMessage(
        `Berhasil menyinkronkan ${res.totalInserted} data default (${res.seededCollections.join(', ')}) ke database.`
      );
      await loadDashboard();
    } else if (res.failedCollections.length > 0) {
      setSyncMessage(
        `Sebagian koleksi gagal disinkronkan (${res.failedCollections
          .map((f) => f.name)
          .join(', ')}). Pastikan Firestore Rules sudah mengizinkan write untuk admin.`
      );
    } else {
      setSyncMessage('Seluruh koleksi katalog & konten sudah terisi di database.');
    }
    setIsSyncing(false);
  };

  const totalRevenue = useMemo(
    () =>
      metrics.orders
        .filter((order) => PAID_STATUSES.includes(order.status))
        .reduce((acc, order) => acc + order.totalAmount, 0),
    [metrics.orders]
  );

  const pendingOrdersCount = useMemo(
    () => metrics.orders.filter((order) => order.status === 'pending').length,
    [metrics.orders]
  );

  const paidOrdersCount = useMemo(
    () =>
      metrics.orders.filter((order) => PAID_STATUSES.includes(order.status)).length,
    [metrics.orders]
  );

  const lowStockProducts = useMemo(() => {
    const low = metrics.products.filter((product) => product.stock <= 10);
    const sorted = (low.length > 0 ? low : [...metrics.products]).sort(
      (a, b) => a.stock - b.stock
    );
    return sorted.slice(0, 4);
  }, [metrics.products]);

  const chartBuckets = useMemo(() => {
    const daysCount = chartRange === '7d' ? 7 : chartRange === '30d' ? 14 : 6;
    const now = new Date();
    const bucketMap = new Map<
      string,
      { label: string; revenue: number; count: number }
    >();

    if (chartRange === 'all') {
      for (let i = daysCount - 1; i >= 0; i -= 1) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        const label = d.toLocaleDateString('id-ID', { month: 'short' });
        bucketMap.set(key, { label, revenue: 0, count: 0 });
      }
      metrics.orders.forEach((order) => {
        const d = new Date(order.createdAt);
        if (Number.isNaN(d.getTime())) return;
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        const existing = bucketMap.get(key);
        if (existing) {
          existing.count += 1;
          if (PAID_STATUSES.includes(order.status)) {
            existing.revenue += order.totalAmount;
          }
        }
      });
    } else {
      const span = chartRange === '7d' ? 7 : 14;
      for (let i = span - 1; i >= 0; i -= 1) {
        const d = new Date(now);
        d.setDate(now.getDate() - i);
        const key = buildDayKey(d);
        const label = d.toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'short',
        });
        bucketMap.set(key, { label, revenue: 0, count: 0 });
      }
      metrics.orders.forEach((order) => {
        const d = new Date(order.createdAt);
        if (Number.isNaN(d.getTime())) return;
        const key = buildDayKey(d);
        const existing = bucketMap.get(key);
        if (existing) {
          existing.count += 1;
          if (PAID_STATUSES.includes(order.status)) {
            existing.revenue += order.totalAmount;
          }
        }
      });
    }

    return Array.from(bucketMap.values());
  }, [metrics.orders, chartRange]);

  const chartGeometry = useMemo(() => {
    const width = 520;
    const height = 165;
    const padX = 16;
    const padTop = 18;
    const padBottom = 14;
    const maxVal = Math.max(
      ...chartBuckets.map((bucket) => bucket.revenue),
      100000
    );

    const points = chartBuckets.map((bucket, idx) => {
      const x =
        chartBuckets.length <= 1
          ? width / 2
          : padX + (idx / (chartBuckets.length - 1)) * (width - padX * 2);
      const normalized = bucket.revenue / maxVal;
      const y = height - padBottom - normalized * (height - padTop - padBottom);
      return { x, y, ...bucket };
    });

    const linePath = points
      .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
      .join(' ');
    const areaPath =
      points.length > 0
        ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(
            height - padBottom
          ).toFixed(1)} L ${points[0].x.toFixed(1)} ${(height - padBottom).toFixed(1)} Z`
        : '';

    return { width, height, points, linePath, areaPath };
  }, [chartBuckets]);

  const statusBreakdown = useMemo(() => {
    const total = metrics.orders.length;
    const delivered = metrics.orders.filter((o) => o.status === 'delivered').length;
    const active = metrics.orders.filter((o) =>
      o.status === 'paid' || o.status === 'preparing' || o.status === 'shipping'
    ).length;
    const pending = metrics.orders.filter((o) => o.status === 'pending').length;
    const cancelled = metrics.orders.filter((o) => o.status === 'cancelled').length;

    const segments = [
      { label: 'Selesai', count: delivered, color: '#4e8a57' },
      { label: 'Diproses / Kirim', count: active, color: '#874321' },
      { label: 'Menunggu Bayar', count: pending, color: '#c77c38' },
      { label: 'Dibatalkan', count: cancelled, color: '#d85c4b' },
    ];

    const radius = 56;
    const circumference = 2 * Math.PI * radius;
    let offsetAcc = 0;

    const arcs = segments.map((segment) => {
      const fraction = total > 0 ? segment.count / total : 0;
      const dash = fraction * circumference;
      const currentOffset = offsetAcc;
      offsetAcc += dash;
      return {
        ...segment,
        fraction,
        dash,
        offset: currentOffset,
      };
    });

    return { total, radius, circumference, arcs };
  }, [metrics.orders]);

  const activeHoverPoint =
    hoveredBucketIndex !== null
      ? chartGeometry.points[hoveredBucketIndex] ?? null
      : null;

  return (
    <div className={styles.pageStack}>
      {(hasMissingSeedData || syncMessage) && (
        <section className={styles.tableSectionCard}>
          <div
            className={styles.tableCardTop}
            style={{ paddingBottom: 20, alignItems: 'center' }}
          >
            <div>
              <h2 className={styles.tableCardTitle}>
                Sinkronisasi Data Storefront → Database Admin
              </h2>
              <p className={styles.tableCardSub}>
                {syncMessage ??
                  'Sebagian data tampilan depan (Produk, Kategori, Slider, Blog, Testimoni, Warna, atau Custom Item) masih berasal dari data default statis dan belum masuk ke database Firestore.'}
              </p>
            </div>
            <div className={styles.tableHeaderActions}>
              <button
                type="button"
                className={styles.btnSolid}
                disabled={isSyncing}
                onClick={handleSyncStorefrontDefaults}
              >
                <RefreshCw size={15} />
                {isSyncing
                  ? 'Menyinkronkan...'
                  : 'Sinkronkan Data Storefront'}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Top 5 KPI Cards (Khayae Portal stats-grid style) */}
      <section className={styles.statsGrid5}>
        <article className={styles.statCard}>
          <div className={`${styles.statIconCircle} ${styles.iconGreen}`}>
            <DollarSign size={22} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statTitle}>Revenue (Paid+)</span>
            <strong className={styles.statValue}>
              {isLoading ? '...' : formatCurrency(totalRevenue)}
            </strong>
            <Link href="/admin/orders" className={styles.statFooterLink}>
              <span className={styles.statTrendUp}>
                {paidOrdersCount} order terbayar
              </span>
              <ArrowUpRight size={14} />
            </Link>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIconCircle} ${styles.iconBlue}`}>
            <ShoppingBag size={22} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statTitle}>Total Orders</span>
            <strong className={styles.statValue}>
              {isLoading ? '...' : metrics.orders.length}
            </strong>
            <Link href="/admin/orders" className={styles.statFooterLink}>
              <span className={styles.statTrendMuted}>Kelola pengiriman</span>
              <ArrowUpRight size={14} />
            </Link>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIconCircle} ${styles.iconOrange}`}>
            <Package size={22} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statTitle}>Active Products</span>
            <strong className={styles.statValue}>
              {isLoading ? '...' : metrics.productsCount}
            </strong>
            <Link href="/admin/products" className={styles.statFooterLink}>
              <span className={styles.statTrendMuted}>
                {metrics.featuredProductsCount} produk pilihan
              </span>
              <ArrowUpRight size={14} />
            </Link>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIconCircle} ${styles.iconPurple}`}>
            <Users size={22} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statTitle}>Registered Users</span>
            <strong className={styles.statValue}>
              {isLoading ? '...' : metrics.users.length}
            </strong>
            <Link href="/admin/users" className={styles.statFooterLink}>
              <span className={styles.statTrendMuted}>Tracking akun user</span>
              <ArrowUpRight size={14} />
            </Link>
          </div>
        </article>

        <article className={styles.statCard}>
          <div
            className={`${styles.statIconCircle} ${
              pendingOrdersCount > 0 ? styles.iconRed : styles.iconOrange
            }`}
          >
            <Clock size={22} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statTitle}>Pending Payment</span>
            <strong className={styles.statValue}>
              {isLoading ? '...' : pendingOrdersCount}
            </strong>
            <Link href="/admin/orders" className={styles.statFooterLink}>
              <span className={styles.statTrendMuted}>Perlu verifikasi</span>
              <ArrowUpRight size={14} />
            </Link>
          </div>
        </article>
      </section>

      {/* Middle Section: Sales & Order Overview (2fr) + Catalog At a Glance (1fr) */}
      <section className={styles.dashboardMiddleGrid}>
        <div className={styles.dashboardCard}>
          <div className={styles.cardHeader}>
            <div>
              <h2 className={styles.cardHeaderTitle}>Sales &amp; Order Overview</h2>
              <p className={styles.tableCardSub}>
                {activeHoverPoint
                  ? `${activeHoverPoint.label}: ${formatCurrency(activeHoverPoint.revenue)} (${activeHoverPoint.count} order)`
                  : 'Pergerakan revenue terkonfirmasi dan komposisi status pesanan'}
              </p>
            </div>
            <div className={styles.cardTabsPill}>
              <button
                type="button"
                className={`${styles.cardTabBtn} ${
                  chartRange === '7d' ? styles.cardTabBtnActive : ''
                }`}
                onClick={() => setChartRange('7d')}
              >
                7 Hari
              </button>
              <button
                type="button"
                className={`${styles.cardTabBtn} ${
                  chartRange === '30d' ? styles.cardTabBtnActive : ''
                }`}
                onClick={() => setChartRange('30d')}
              >
                14 Hari
              </button>
              <button
                type="button"
                className={`${styles.cardTabBtn} ${
                  chartRange === 'all' ? styles.cardTabBtnActive : ''
                }`}
                onClick={() => setChartRange('all')}
              >
                6 Bulan
              </button>
            </div>
          </div>

          <div className={styles.salesOverviewContent}>
            <div className={styles.chartArea}>
              <svg
                className={styles.svgChart}
                viewBox={`0 0 ${chartGeometry.width} ${chartGeometry.height}`}
                preserveAspectRatio="none"
                role="img"
                aria-label="Sales trend area chart"
              >
                <defs>
                  <linearGradient id="rawflowerSageGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#99ad71" stopOpacity="0.42" />
                    <stop offset="100%" stopColor="#99ad71" stopOpacity="0.03" />
                  </linearGradient>
                </defs>

                {[0.25, 0.5, 0.75].map((ratio) => {
                  const y = 18 + ratio * (chartGeometry.height - 32);
                  return (
                    <line
                      key={ratio}
                      x1="12"
                      y1={y}
                      x2={chartGeometry.width - 12}
                      y2={y}
                      stroke="#f0e8dc"
                      strokeDasharray="4 4"
                      strokeWidth="1"
                    />
                  );
                })}

                {chartGeometry.areaPath && (
                  <path d={chartGeometry.areaPath} fill="url(#rawflowerSageGrad)" />
                )}
                {chartGeometry.linePath && (
                  <path
                    d={chartGeometry.linePath}
                    fill="none"
                    stroke="#6f8748"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}

                {chartGeometry.points.map((pt, idx) => (
                  <g key={`${pt.label}-${idx}`}>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={hoveredBucketIndex === idx ? 5.5 : 3.5}
                      fill={hoveredBucketIndex === idx ? '#874321' : '#ffffff'}
                      stroke={hoveredBucketIndex === idx ? '#ffffff' : '#6f8748'}
                      strokeWidth="2"
                      style={{ cursor: 'pointer', transition: 'all 0.15s ease' }}
                      onMouseEnter={() => setHoveredBucketIndex(idx)}
                      onMouseLeave={() => setHoveredBucketIndex(null)}
                    />
                  </g>
                ))}
              </svg>

              <div className={styles.chartAxisLabels}>
                {chartBuckets.map((bucket, idx) => {
                  const showLabel =
                    chartBuckets.length <= 7 ||
                    idx === 0 ||
                    idx === chartBuckets.length - 1 ||
                    idx % 2 === 0;
                  return (
                    <span
                      key={`${bucket.label}-${idx}`}
                      style={{ opacity: showLabel ? 1 : 0 }}
                    >
                      {bucket.label}
                    </span>
                  );
                })}
              </div>
            </div>

            <div className={styles.donutArea}>
              <div className={styles.donutWrap}>
                <svg className={styles.donutSvg} viewBox="0 0 140 140">
                  <circle
                    cx="70"
                    cy="70"
                    r={statusBreakdown.radius}
                    fill="none"
                    stroke="#f0e8dc"
                    strokeWidth="14"
                  />
                  {statusBreakdown.arcs.map((arc) =>
                    arc.dash > 0 ? (
                      <circle
                        key={arc.label}
                        cx="70"
                        cy="70"
                        r={statusBreakdown.radius}
                        fill="none"
                        stroke={arc.color}
                        strokeWidth="14"
                        strokeDasharray={`${arc.dash} ${statusBreakdown.circumference}`}
                        strokeDashoffset={-arc.offset}
                        transform="rotate(-90 70 70)"
                      />
                    ) : null
                  )}
                </svg>
                <div className={styles.donutCenter}>
                  <span className={styles.donutCenterLabel}>Total Order</span>
                  <strong className={styles.donutCenterValue}>
                    {statusBreakdown.total}
                  </strong>
                </div>
              </div>

              <div className={styles.donutLegend}>
                {statusBreakdown.arcs.map((arc) => (
                  <div key={arc.label} className={styles.legendRow}>
                    <span
                      className={styles.legendDot}
                      style={{ backgroundColor: arc.color }}
                    />
                    <span className={styles.legendName}>{arc.label}</span>
                    <span className={styles.legendValue}>{arc.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className={styles.dashboardCard}>
          <div className={styles.cardHeader}>
            <h2 className={styles.cardHeaderTitle}>At a Glance</h2>
            <Link href="/admin/products" className={styles.viewAllLink}>
              Catalog
            </Link>
          </div>

          <div className={styles.glanceList}>
            <Link href="/admin/products" className={styles.glanceItem}>
              <span className={`${styles.glanceIcon} ${styles.iconOrange}`}>
                <Layers size={16} />
              </span>
              <span className={styles.glanceName}>Product / Collection</span>
              <strong className={styles.glanceValue}>{metrics.productsCount}</strong>
            </Link>

            <Link href="/admin/popular-products" className={styles.glanceItem}>
              <span className={`${styles.glanceIcon} ${styles.iconPurple}`}>
                <Star size={16} />
              </span>
              <span className={styles.glanceName}>Popular Product</span>
              <strong className={styles.glanceValue}>
                {metrics.featuredProductsCount}
              </strong>
            </Link>

            <Link href="/admin/colors" className={styles.glanceItem}>
              <span className={`${styles.glanceIcon} ${styles.iconBlue}`}>
                <Palette size={16} />
              </span>
              <span className={styles.glanceName}>Paper Colors</span>
              <strong className={styles.glanceValue}>{metrics.colorsCount}</strong>
            </Link>

            <Link href="/admin/custom-products" className={styles.glanceItem}>
              <span className={`${styles.glanceIcon} ${styles.iconGreen}`}>
                <Flower2 size={16} />
              </span>
              <span className={styles.glanceName}>Custom Product</span>
              <strong className={styles.glanceValue}>{metrics.customItemsCount}</strong>
            </Link>

            <Link href="/admin/sliders" className={styles.glanceItem}>
              <span className={`${styles.glanceIcon} ${styles.iconOrange}`}>
                <Images size={16} />
              </span>
              <span className={styles.glanceName}>Shop &amp; Blog Slider</span>
              <strong className={styles.glanceValue}>
                {metrics.activeSlidersCount}/{metrics.slidersCount}
              </strong>
            </Link>

            <Link href="/admin/blogs" className={styles.glanceItem}>
              <span className={`${styles.glanceIcon} ${styles.iconBlue}`}>
                <BookOpen size={16} />
              </span>
              <span className={styles.glanceName}>Blog &amp; Journal</span>
              <strong className={styles.glanceValue}>
                {metrics.publishedBlogsCount}/{metrics.blogsCount}
              </strong>
            </Link>

            <Link href="/admin/testimonials" className={styles.glanceItem}>
              <span className={`${styles.glanceIcon} ${styles.iconPurple}`}>
                <MessageSquareQuote size={16} />
              </span>
              <span className={styles.glanceName}>Testimonial</span>
              <strong className={styles.glanceValue}>
                {metrics.testimonialsCount}
              </strong>
            </Link>

            <Link href="/admin/inquiries" className={styles.glanceItem}>
              <span
                className={`${styles.glanceIcon} ${
                  metrics.unreadInquiriesCount > 0 ? styles.iconRed : styles.iconGreen
                }`}
              >
                <Mail size={16} />
              </span>
              <span className={styles.glanceName}>Pesan Get In Touch</span>
              <strong className={styles.glanceValue}>
                {metrics.unreadInquiriesCount > 0
                  ? `${metrics.unreadInquiriesCount} baru`
                  : metrics.inquiriesCount}
              </strong>
            </Link>
          </div>
        </div>
      </section>

      {/* Bottom 3 Columns: Low Stock, Latest Orders, Recent Registered Users */}
      <section className={styles.dashboardBottomGrid}>
        <div className={styles.dashboardCard}>
          <div className={styles.cardHeader}>
            <h2 className={styles.cardHeaderTitle}>Stok Perlu Perhatian</h2>
            <Link href="/admin/products" className={styles.viewAllLink}>
              Lihat Semua
            </Link>
          </div>

          {isLoading ? (
            <p className={styles.statusMessage}>Memuat stok produk...</p>
          ) : lowStockProducts.length === 0 ? (
            <p className={styles.statusMessage}>Belum ada data produk.</p>
          ) : (
            lowStockProducts.map((product) => (
              <Link
                key={product.id}
                href="/admin/products"
                className={styles.listRowItem}
                style={{ textDecoration: 'none', color: 'inherit' }}
              >
                {product.images?.[0] ? (
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className={styles.listThumbRect}
                  />
                ) : (
                  <div className={styles.listAvatarCircle}>RF</div>
                )}
                <div className={styles.listInfo}>
                  <span className={styles.listTitle}>{product.name}</span>
                  <span className={styles.listSub}>
                    {formatCurrency(product.price)}
                  </span>
                </div>
                <div className={styles.listRight}>
                  <span
                    className={
                      product.stock <= 10 ? styles.stockAlertText : styles.legendValue
                    }
                  >
                    Stok {product.stock}
                  </span>
                </div>
              </Link>
            ))
          )}
        </div>

        <div className={styles.dashboardCard}>
          <div className={styles.cardHeader}>
            <h2 className={styles.cardHeaderTitle}>Order Terbaru</h2>
            <Link href="/admin/orders" className={styles.viewAllLink}>
              Semua Order
            </Link>
          </div>

          {isLoading ? (
            <p className={styles.statusMessage}>Memuat pesanan terbaru...</p>
          ) : metrics.orders.length === 0 ? (
            <p className={styles.statusMessage}>Belum ada pesanan masuk.</p>
          ) : (
            metrics.orders.slice(0, 4).map((order) => (
              <Link
                key={order.id}
                href="/admin/orders"
                className={styles.listRowItem}
                style={{ textDecoration: 'none', color: 'inherit' }}
              >
                <div className={styles.listAvatarCircle}>
                  {getInitials(order.address?.recipientName)}
                </div>
                <div className={styles.listInfo}>
                  <span className={styles.listTitle}>
                    {order.address?.recipientName || order.userId.slice(0, 8)}
                  </span>
                  <span className={styles.listSub}>
                    {order.items.length} item • {formatDate(order.createdAt)}
                  </span>
                </div>
                <div className={styles.listRight}>
                  <span className={styles.legendValue}>
                    {formatCurrency(order.totalAmount)}
                  </span>
                  <div style={{ marginTop: 4 }}>
                    <span
                      className={`${styles.tableBadge} ${
                        STATUS_BADGE_CLASS[order.status] ?? styles.badgeGray
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>

        <div className={styles.dashboardCard}>
          <div className={styles.cardHeader}>
            <h2 className={styles.cardHeaderTitle}>User Terdaftar</h2>
            <Link href="/admin/users" className={styles.viewAllLink}>
              Semua User
            </Link>
          </div>

          {isLoading ? (
            <p className={styles.statusMessage}>Memuat daftar user...</p>
          ) : metrics.users.length === 0 ? (
            <p className={styles.statusMessage}>Belum ada user terdaftar.</p>
          ) : (
            metrics.users.slice(0, 4).map((member) => (
              <Link
                key={member.id}
                href="/admin/users"
                className={styles.listRowItem}
                style={{ textDecoration: 'none', color: 'inherit' }}
              >
                <div className={styles.listAvatarCircle}>
                  {getInitials(member.name)}
                </div>
                <div className={styles.listInfo}>
                  <span className={styles.listTitle}>{member.name}</span>
                  <span className={styles.listSub}>{member.email}</span>
                </div>
                <div className={styles.listRight}>
                  <span
                    className={`${styles.tableBadge} ${
                      member.role === 'admin' ? styles.badgeBrown : styles.badgeGreen
                    }`}
                  >
                    {member.role}
                  </span>
                </div>
              </Link>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
