'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Eye } from 'lucide-react';
import { CheckoutController } from '@/controllers/Checkout.controller';
import { formatCurrency, formatDate } from '@/lib/format';
import { OrderModel, type Order, type OrderStatus } from '@/models';
import styles from './AdminViews.module.css';

const ORDER_STATUSES: OrderStatus[] = [
  'pending',
  'paid',
  'preparing',
  'shipping',
  'delivered',
  'cancelled',
];

const REVENUE_STATUSES = new Set<OrderStatus>([
  'paid',
  'preparing',
  'shipping',
  'delivered',
]);

export function AdminOrdersView() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [search, setSearch] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('');

  const loadOrders = async () => {
    setLoading(true);
    try {
      const list = await OrderModel.findAll();
      setOrders(list);
    } catch {
      // Gracefully handle empty/restricted Firestore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadOrders();
  }, []);

  const stats = useMemo(() => {
    const paidOrders = orders.filter((o) => REVENUE_STATUSES.has(o.status));
    const revenue = paidOrders.reduce((sum, o) => sum + o.totalAmount, 0);
    const pendingCount = orders.filter((o) => o.status === 'pending').length;
    const withProofCount = orders.filter((o) => Boolean(o.paymentProofUrl)).length;
    return {
      total: orders.length,
      revenue,
      pendingCount,
      paidCount: paidOrders.length,
      withProofCount,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const term = search.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== 'all' && order.status !== statusFilter) {
        return false;
      }
      if (!term) return true;
      return (
        order.id.toLowerCase().includes(term) ||
        order.userId.toLowerCase().includes(term) ||
        order.address.recipientName.toLowerCase().includes(term) ||
        order.address.phone.toLowerCase().includes(term) ||
        order.paymentMethod.provider.toLowerCase().includes(term)
      );
    });
  }, [orders, statusFilter, search]);

  const selectedOrder =
    orders.find((o) => o.id === selectedOrderId) ?? null;

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    setFeedback('');
    const res = await CheckoutController.updateOrderStatus(orderId, status);
    if (res.success) {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status } : o))
      );
      setFeedback(`Status order ${orderId} diubah menjadi "${status}".`);
    } else {
      setFeedback(res.error ?? 'Gagal memperbarui status order.');
    }
  };

  return (
    <div>
      <div className={styles.headerBar}>
        <div>
          <h1 className={styles.pageTitle}>Orders &amp; Payments</h1>
          <p className={styles.pageSubtitle}>
            Pantau seluruh pesanan masuk, bukti pembayaran, dan status pengiriman
          </p>
        </div>
        <button
          type="button"
          className={styles.secondaryBtn}
          onClick={() => void loadOrders()}
        >
          Refresh Data
        </button>
      </div>

      <section className={styles.kpiGrid}>
        <div className={styles.kpiCard}>
          <p className={styles.kpiLabel}>Total Orders</p>
          <p className={styles.kpiValue}>{stats.total}</p>
        </div>
        <div className={styles.kpiCard}>
          <p className={styles.kpiLabel}>Total Revenue (Paid+)</p>
          <p className={styles.kpiValue} style={{ fontSize: '1.55rem' }}>
            {formatCurrency(stats.revenue)}
          </p>
        </div>
        <div className={styles.kpiCard}>
          <p className={styles.kpiLabel}>Pending Payment</p>
          <p className={styles.kpiValue}>{stats.pendingCount}</p>
        </div>
        <div className={styles.kpiCard}>
          <p className={styles.kpiLabel}>Paid / Active Orders</p>
          <p className={styles.kpiValue}>{stats.paidCount}</p>
        </div>
        <div className={styles.kpiCard}>
          <p className={styles.kpiLabel}>Payment Proofs Uploaded</p>
          <p className={styles.kpiValue}>{stats.withProofCount}</p>
        </div>
      </section>

      <div className={styles.toolbarRow}>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari Order ID, nama penerima, no. HP, metode bayar..."
          className={styles.input}
          style={{ maxWidth: 340 }}
        />

        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as 'all' | OrderStatus)
          }
          className={styles.select}
          style={{ maxWidth: 200 }}
        >
          <option value="all">Semua Status ({orders.length})</option>
          {ORDER_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {feedback && <p className={styles.noticeBanner}>{feedback}</p>}

      {selectedOrder && (
        <section className={styles.panelCard}>
          <div className={styles.headerBar} style={{ marginBottom: 14 }}>
            <div>
              <h2
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.5rem',
                }}
              >
                Detail Order &amp; Payment: {selectedOrder.id}
              </h2>
              <p className={styles.pageSubtitle}>
                User ID: {selectedOrder.userId} · Dibuat:{' '}
                {formatDate(selectedOrder.createdAt)}
              </p>
            </div>
            <button
              type="button"
              className={styles.secondaryBtn}
              onClick={() => setSelectedOrderId(null)}
            >
              Tutup Detail
            </button>
          </div>

          <div className={styles.formGrid}>
            <div>
              <p className={styles.label}>Alamat Pengiriman &amp; Kurir</p>
              <p style={{ fontSize: '0.82rem', marginTop: 6, lineHeight: 1.6 }}>
                <strong>{selectedOrder.address.recipientName}</strong> (
                {selectedOrder.address.phone})
                <br />
                {selectedOrder.address.street}, {selectedOrder.address.city}{' '}
                {selectedOrder.address.postalCode}
                <br />
                Kurir: {selectedOrder.shipping.courier} —{' '}
                {selectedOrder.shipping.service} (
                {formatCurrency(selectedOrder.shippingCost)})
              </p>
              {selectedOrder.address.notes && (
                <p
                  style={{
                    fontSize: '0.78rem',
                    marginTop: 8,
                    padding: '6px 10px',
                    background: '#fdf6e9',
                    borderRadius: 4,
                  }}
                >
                  <strong>Catatan / Kartu Ucapan:</strong>{' '}
                  {selectedOrder.address.notes}
                </p>
              )}
            </div>

            <div>
              <p className={styles.label}>Pembayaran &amp; Bukti Transfer</p>
              <p style={{ fontSize: '0.82rem', marginTop: 6, lineHeight: 1.6 }}>
                Metode: <strong>{selectedOrder.paymentMethod.provider}</strong> (
                {selectedOrder.paymentMethod.type})
                <br />
                Subtotal: {formatCurrency(selectedOrder.subtotal)} · Ongkir:{' '}
                {formatCurrency(selectedOrder.shippingCost)}
                <br />
                <strong>
                  Total: {formatCurrency(selectedOrder.totalAmount)}
                </strong>
              </p>
              {selectedOrder.paymentProofUrl ? (
                <div style={{ marginTop: 10, display: 'flex', gap: 10, alignItems: 'center' }}>
                  <img
                    src={selectedOrder.paymentProofUrl}
                    alt={`Bukti bayar ${selectedOrder.id}`}
                    style={{
                      width: 72,
                      height: 72,
                      objectFit: 'cover',
                      borderRadius: 6,
                      border: '1px solid #bfa88b',
                    }}
                  />
                  <a
                    href={selectedOrder.paymentProofUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={styles.secondaryBtn}
                  >
                    <span>Lihat Bukti Penuh</span>
                    <ExternalLink size={12} />
                  </a>
                </div>
              ) : (
                <p style={{ fontSize: '0.75rem', color: '#755b4d', marginTop: 8 }}>
                  Belum ada bukti transfer yang diunggah.
                </p>
              )}
            </div>
          </div>

          <div style={{ marginTop: 16 }}>
            <p className={styles.label} style={{ marginBottom: 8 }}>
              Item Dipesan ({selectedOrder.items.length})
            </p>
            <div style={{ display: 'grid', gap: 8 }}>
              {selectedOrder.items.map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    padding: '8px 12px',
                    background: '#fdf6e9',
                    borderRadius: 6,
                    fontSize: '0.8rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <img
                      src={item.imageUrl || '/logo.webp'}
                      alt={item.name}
                      className={styles.thumb}
                    />
                    <div>
                      <strong>{item.name}</strong>
                      <p style={{ fontSize: '0.72rem', color: '#755b4d' }}>
                        {item.kind === 'custom_bouquet'
                          ? `Custom Bouquet (${item.customItems?.length ?? 0} item)`
                          : item.selectedColorName || 'Standard'}
                        {item.selectedAdditionalNames?.length
                          ? ` · + ${item.selectedAdditionalNames.join(', ')}`
                          : ''}
                      </p>
                    </div>
                  </div>
                  <span>
                    {item.quantity} × {formatCurrency(item.unitPrice)} ={' '}
                    <strong>
                      {formatCurrency(item.unitPrice * item.quantity)}
                    </strong>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Tanggal</th>
              <th>Penerima</th>
              <th>Item</th>
              <th>Total</th>
              <th>Payment</th>
              <th>Bukti</th>
              <th>Status</th>
              <th>Detail</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={9}>Memuat seluruh order &amp; pembayaran...</td>
              </tr>
            ) : filteredOrders.length === 0 ? (
              <tr>
                <td colSpan={9}>Tidak ada pesanan yang cocok.</td>
              </tr>
            ) : (
              filteredOrders.map((order) => (
                <tr key={order.id}>
                  <td>
                    <Link
                      href={`/orders/${order.id}`}
                      style={{ textDecoration: 'underline', fontWeight: 600 }}
                    >
                      {order.id}
                    </Link>
                  </td>
                  <td>{formatDate(order.createdAt)}</td>
                  <td>
                    <strong>{order.address.recipientName}</strong>
                    <div style={{ fontSize: '0.7rem', color: '#755b4d' }}>
                      {order.address.phone}
                    </div>
                  </td>
                  <td>{order.items.reduce((s, i) => s + i.quantity, 0)} item</td>
                  <td>
                    <strong>{formatCurrency(order.totalAmount)}</strong>
                  </td>
                  <td>{order.paymentMethod.provider}</td>
                  <td>
                    {order.paymentProofUrl ? (
                      <a
                        href={order.paymentProofUrl}
                        target="_blank"
                        rel="noreferrer"
                        style={{ color: '#2f6b48', fontWeight: 700 }}
                      >
                        Ada Bukti
                      </a>
                    ) : (
                      <span style={{ color: '#9b8475' }}>-</span>
                    )}
                  </td>
                  <td>
                    <select
                      value={order.status}
                      onChange={(e) =>
                        void handleStatusChange(
                          order.id,
                          e.target.value as OrderStatus
                        )
                      }
                      className={styles.select}
                      style={{ minWidth: 124 }}
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <button
                      type="button"
                      className={styles.secondaryBtn}
                      onClick={() => setSelectedOrderId(order.id)}
                    >
                      <Eye size={13} />
                      <span>Detail</span>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
