'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  DollarSign,
  Eye,
  RefreshCw,
  Search,
  ShoppingBag,
  X,
} from 'lucide-react';
import { CheckoutController } from '@/controllers/Checkout.controller';
import { UserController } from '@/controllers/User.controller';
import { formatCurrency, formatDate } from '@/lib/format';
import { OrderModel, type Order, type OrderStatus, type User } from '@/models';
import styles from './AdminViews.module.css';

const ORDER_STATUSES: ReadonlyArray<{ value: OrderStatus; label: string }> = [
  { value: 'pending', label: 'Menunggu Bayar' },
  { value: 'paid', label: 'Sudah Dibayar' },
  { value: 'preparing', label: 'Disiapkan' },
  { value: 'shipping', label: 'Dalam Pengiriman' },
  { value: 'delivered', label: 'Terkirim / Selesai' },
  { value: 'cancelled', label: 'Dibatalkan' },
];

const STATUS_BADGE_MAP: Record<OrderStatus, string> = {
  pending: styles.badgeOrange,
  paid: styles.badgeBrown,
  preparing: styles.badgeBrown,
  shipping: styles.badgeBrown,
  delivered: styles.badgeGreen,
  cancelled: styles.badgeRed,
};

const PAID_STATUSES: ReadonlyArray<OrderStatus> = [
  'paid',
  'preparing',
  'shipping',
  'delivered',
];

export function AdminOrdersView() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [trackingInput, setTrackingInput] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const fetchData = async () => {
    setIsLoading(true);
    const [ordersData, usersRes] = await Promise.all([
      OrderModel.findAll().catch(() => [] as Order[]),
      UserController.listAllUsers(),
    ]);
    const sortedOrders = [...ordersData].sort((a, b) =>
      (b.createdAt ?? '').localeCompare(a.createdAt ?? '')
    );
    setOrders(sortedOrders);
    setUsers(usersRes.data ?? []);
    setIsLoading(false);
  };

  useEffect(() => {
    void fetchData();
  }, []);

  const userMap = useMemo(() => {
    const map = new Map<string, User>();
    users.forEach((member) => map.set(member.id, member));
    return map;
  }, [users]);

  const countsByStatus = useMemo(() => {
    const counts: Record<OrderStatus, number> = {
      pending: 0,
      paid: 0,
      preparing: 0,
      shipping: 0,
      delivered: 0,
      cancelled: 0,
    };
    orders.forEach((order) => {
      counts[order.status] = (counts[order.status] ?? 0) + 1;
    });
    return counts;
  }, [orders]);

  const totalRevenue = useMemo(
    () =>
      orders
        .filter((order) => PAID_STATUSES.includes(order.status))
        .reduce((acc, order) => acc + order.totalAmount, 0),
    [orders]
  );

  const filteredOrders = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== 'all' && order.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      const customer = userMap.get(order.userId);
      const haystack = [
        order.id,
        order.userId,
        customer?.name,
        customer?.email,
        order.address?.recipientName,
        order.address?.phone,
        order.address?.city,
        order.shipping?.courier,
        order.paymentMethod?.provider,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [orders, statusFilter, searchTerm, userMap]);

  const selectedOrder = useMemo(
    () => orders.find((order) => order.id === selectedOrderId) ?? null,
    [orders, selectedOrderId]
  );

  const handleStatusChange = async (
    orderId: string,
    nextStatus: OrderStatus,
    trackingNumber?: string
  ) => {
    setUpdatingId(orderId);
    setFeedback(null);
    const res = await CheckoutController.updateOrderStatus(orderId, nextStatus, {
      ...(trackingNumber !== undefined ? { trackingNumber } : {}),
    });
    if (res.success) {
      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId
            ? {
                ...order,
                status: nextStatus,
                ...(trackingNumber !== undefined ? { trackingNumber } : {}),
              }
            : order
        )
      );
      setFeedback(
        `Status pesanan #${orderId.slice(0, 8).toUpperCase()} diperbarui ke ${nextStatus}.`
      );
    } else {
      setFeedback(res.error || 'Gagal memperbarui status pesanan.');
    }
    setUpdatingId(null);
  };

  const resetFilters = () => {
    setStatusFilter('all');
    setSearchTerm('');
  };

  return (
    <div className={styles.pageStack}>
      {/* KPI Overview */}
      <section className={styles.statsGrid4}>
        <article className={styles.statCard}>
          <div className={`${styles.statIconCircle} ${styles.iconGreen}`}>
            <DollarSign size={21} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statTitle}>Revenue (Paid+)</span>
            <strong className={styles.statValue}>
              {formatCurrency(totalRevenue)}
            </strong>
            <span className={styles.statTrendUp}>
              Pembayaran terkonfirmasi
            </span>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIconCircle} ${styles.iconBlue}`}>
            <ShoppingBag size={21} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statTitle}>Total Orders</span>
            <strong className={styles.statValue}>{orders.length}</strong>
            <span className={styles.statTrendMuted}>Seluruh transaksi masuk</span>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIconCircle} ${styles.iconOrange}`}>
            <Clock size={21} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statTitle}>Menunggu Bayar</span>
            <strong className={styles.statValue}>{countsByStatus.pending}</strong>
            <span className={styles.statTrendMuted}>Perlu verifikasi admin</span>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIconCircle} ${styles.iconPurple}`}>
            <CheckCircle2 size={21} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statTitle}>Pesanan Selesai</span>
            <strong className={styles.statValue}>
              {countsByStatus.delivered}
            </strong>
            <span className={styles.statTrendMuted}>
              {countsByStatus.shipping} sedang dikirim
            </span>
          </div>
        </article>
      </section>

      {/* Khayae-style Pill Tabs */}
      <div className={styles.tabsContainer}>
        <button
          type="button"
          className={`${styles.tabBtn} ${
            statusFilter === 'all' ? styles.tabBtnActive : ''
          }`}
          onClick={() => setStatusFilter('all')}
        >
          Semua ({orders.length})
        </button>
        {ORDER_STATUSES.map((item) => (
          <button
            key={item.value}
            type="button"
            className={`${styles.tabBtn} ${
              statusFilter === item.value ? styles.tabBtnActive : ''
            }`}
            onClick={() => setStatusFilter(item.value)}
          >
            {item.label} ({countsByStatus[item.value]})
          </button>
        ))}
      </div>

      {/* Expandable Order & Payment Detail Panel */}
      {selectedOrder && (
        <section className={styles.formPanel}>
          <div className={styles.formPanelHeader}>
            <div>
              <h2 className={styles.formPanelTitle}>
                Detail Pesanan #{selectedOrder.id.slice(0, 8).toUpperCase()}
              </h2>
              <p className={styles.tableCardSub}>
                Dibuat pada {formatDate(selectedOrder.createdAt)} •{' '}
                {selectedOrder.paymentMethod?.type} ({selectedOrder.paymentMethod?.provider})
              </p>
            </div>
            <div className={styles.tableHeaderActions}>
              <span
                className={`${styles.tableBadge} ${
                  STATUS_BADGE_MAP[selectedOrder.status] ?? styles.badgeGray
                }`}
              >
                {selectedOrder.status}
              </span>
              <button
                type="button"
                className={styles.actionIconBtn}
                onClick={() => setSelectedOrderId(null)}
                aria-label="Tutup detail"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          <div className={styles.formGrid}>
            <div className={styles.field}>
              <span className={styles.label}>Customer Akun</span>
              <p className={styles.itemPrimary}>
                {userMap.get(selectedOrder.userId)?.name || 'User Terdaftar'}
              </p>
              <p className={styles.itemSecondary}>
                {userMap.get(selectedOrder.userId)?.email || selectedOrder.userId}
              </p>
            </div>

            <div className={styles.field}>
              <span className={styles.label}>Penerima &amp; Alamat Pengiriman</span>
              <p className={styles.itemPrimary}>
                {selectedOrder.address?.recipientName} ({selectedOrder.address?.phone})
              </p>
              <p className={styles.itemSecondary}>
                {selectedOrder.address?.street}, {selectedOrder.address?.city}{' '}
                {selectedOrder.address?.postalCode}
              </p>
              {selectedOrder.address?.notes && (
                <p className={styles.itemSecondary}>
                  Catatan: &ldquo;{selectedOrder.address.notes}&rdquo;
                </p>
              )}
            </div>

            <div className={styles.field}>
              <span className={styles.label}>Kurir &amp; Rincian Biaya</span>
              <p className={styles.itemPrimary}>
                {selectedOrder.shipping?.courier} — {selectedOrder.shipping?.service}
              </p>
              <p className={styles.itemSecondary}>
                Subtotal {formatCurrency(selectedOrder.subtotal)} + Ongkir{' '}
                {formatCurrency(selectedOrder.shippingCost)} ={' '}
                <strong>{formatCurrency(selectedOrder.totalAmount)}</strong>
              </p>
            </div>

            <div className={styles.field}>
              <span className={styles.label}>Verifikasi Pembayaran &amp; Nomor Resi</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <select
                  className={styles.selectInput}
                  value={selectedOrder.status}
                  disabled={updatingId === selectedOrder.id}
                  onChange={(e) =>
                    handleStatusChange(
                      selectedOrder.id,
                      e.target.value as OrderStatus,
                      trackingInput || selectedOrder.trackingNumber
                    )
                  }
                >
                  {ORDER_STATUSES.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                {selectedOrder.paymentProofUrl ? (
                  <a
                    href={selectedOrder.paymentProofUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={styles.btnOutline}
                  >
                    Buka Bukti Transfer
                  </a>
                ) : (
                  <span className={styles.itemSecondary}>Belum ada bukti bayar</span>
                )}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
                <input
                  type="text"
                  className={styles.input}
                  placeholder="Input No. Resi / Kurir Tracking..."
                  value={trackingInput}
                  onChange={(e) => setTrackingInput(e.target.value)}
                />
                <button
                  type="button"
                  className={styles.btnSolid}
                  disabled={updatingId === selectedOrder.id}
                  onClick={() =>
                    handleStatusChange(
                      selectedOrder.id,
                      selectedOrder.status,
                      trackingInput.trim()
                    )
                  }
                >
                  Simpan Resi
                </button>
              </div>
            </div>

            <div className={`${styles.field} ${styles.fieldFull}`}>
              <span className={styles.label}>
                Item Pesanan ({selectedOrder.items.length})
              </span>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                  gap: 12,
                }}
              >
                {selectedOrder.items.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      padding: 12,
                      borderRadius: 10,
                      border: '1px solid #eae3d8',
                      background: '#faf6f3',
                    }}
                  >
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className={styles.itemThumb}
                      />
                    ) : (
                      <div className={styles.listAvatarCircle}>RF</div>
                    )}
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <p className={styles.itemPrimary}>{item.name}</p>
                      <p className={styles.itemSecondary}>
                        {item.quantity}x {formatCurrency(item.unitPrice)}
                        {item.selectedColorName
                          ? ` • ${item.selectedColorName}`
                          : ''}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Khayae Table Card */}
      <section className={styles.tableSectionCard}>
        <div className={styles.tableCardTop}>
          <div>
            <h2 className={styles.tableCardTitle}>Daftar Pesanan Pelanggan</h2>
            <p className={styles.tableCardSub}>
              Menampilkan {filteredOrders.length} dari {orders.length} transaksi
              {feedback ? ` • ${feedback}` : ''}
            </p>
          </div>
          <div className={styles.tableHeaderActions}>
            <button
              type="button"
              className={styles.btnOutline}
              onClick={fetchData}
              disabled={isLoading}
            >
              <RefreshCw size={15} />
              {isLoading ? 'Memuat...' : 'Refresh'}
            </button>
          </div>
        </div>

        <div className={styles.tableFiltersBar}>
          <div className={styles.filterGroupLeft}>
            <div className={styles.searchInputWrap}>
              <Search size={16} color="#9e9087" />
              <input
                type="text"
                className={styles.searchInput}
                placeholder="Cari Order ID, customer, kota, kurir..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <select
              className={styles.selectInput}
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'all' | OrderStatus)
              }
            >
              <option value="all">Semua Status</option>
              {ORDER_STATUSES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>

            {(searchTerm || statusFilter !== 'all') && (
              <button
                type="button"
                className={styles.btnOutline}
                onClick={resetFilters}
              >
                Reset Filter
              </button>
            )}
          </div>
        </div>

        {isLoading ? (
          <p className={styles.statusMessage}>Memuat seluruh pesanan...</p>
        ) : filteredOrders.length === 0 ? (
          <p className={styles.statusMessage}>
            Tidak ada pesanan yang cocok dengan filter saat ini.
          </p>
        ) : (
          <div className={styles.tableResponsive}>
            <table className={styles.khayaeTable}>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer &amp; Penerima</th>
                  <th>Item &amp; Pengiriman</th>
                  <th>Total Pembayaran</th>
                  <th>Bukti</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Kontrol</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => {
                  const customer = userMap.get(order.userId);
                  return (
                    <tr key={order.id}>
                      <td>
                        <p className={styles.itemPrimary}>
                          #{order.id.slice(0, 8).toUpperCase()}
                        </p>
                        <p className={styles.itemSecondary}>
                          {formatDate(order.createdAt)}
                        </p>
                      </td>

                      <td>
                        <p className={styles.itemPrimary}>
                          {order.address?.recipientName || customer?.name || '-'}
                        </p>
                        <p className={styles.itemSecondary}>
                          {customer?.email || order.userId.slice(0, 12)} •{' '}
                          {order.address?.phone}
                        </p>
                      </td>

                      <td>
                        <p className={styles.itemPrimary}>
                          {order.items.length} item (
                          {order.items[0]?.name || 'Buket'})
                        </p>
                        <p className={styles.itemSecondary}>
                          {order.shipping?.courier} • {order.address?.city}
                          {order.trackingNumber
                            ? ` • Resi: ${order.trackingNumber}`
                            : ''}
                        </p>
                      </td>

                      <td>
                        <p className={styles.itemPrimary}>
                          {formatCurrency(order.totalAmount)}
                        </p>
                        <p className={styles.itemSecondary}>
                          {order.paymentMethod?.provider || order.paymentMethod?.type}
                        </p>
                      </td>

                      <td>
                        {order.paymentProofUrl ? (
                          <a
                            href={order.paymentProofUrl}
                            target="_blank"
                            rel="noreferrer"
                            className={`${styles.tableBadge} ${styles.badgeGreen}`}
                            style={{ textDecoration: 'none' }}
                          >
                            Ada Bukti
                          </a>
                        ) : (
                          <span className={`${styles.tableBadge} ${styles.badgeGray}`}>
                            Belum Ada
                          </span>
                        )}
                      </td>

                      <td>
                        <span
                          className={`${styles.tableBadge} ${
                            STATUS_BADGE_MAP[order.status] ?? styles.badgeGray
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>

                      <td className={styles.tdActions}>
                        <select
                          className={styles.selectInput}
                          style={{ padding: '7px 10px', fontSize: 12 }}
                          value={order.status}
                          disabled={updatingId === order.id}
                          onChange={(e) =>
                            handleStatusChange(
                              order.id,
                              e.target.value as OrderStatus
                            )
                          }
                        >
                          {ORDER_STATUSES.map((item) => (
                            <option key={item.value} value={item.value}>
                              {item.label}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          className={styles.actionIconBtn}
                          title="Lihat detail pesanan"
                          onClick={() => {
                            const nextId =
                              selectedOrderId === order.id ? null : order.id;
                            setSelectedOrderId(nextId);
                            setTrackingInput(order.trackingNumber ?? '');
                          }}
                        >
                          <Eye size={15} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
