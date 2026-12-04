'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { CheckoutController } from '@/controllers/Checkout.controller';
import { formatCurrency } from '@/lib/format';
import {
  BlogModel,
  CategoryModel,
  CustomItemModel,
  OrderModel,
  ProductModel,
  UserModel,
  type Order,
  type OrderStatus,
} from '@/models';
import styles from './AdminViews.module.css';

const ORDER_STATUSES: OrderStatus[] = [
  'pending',
  'paid',
  'preparing',
  'shipping',
  'delivered',
  'cancelled',
];

export function AdminDashboardOverview() {
  const [counts, setCounts] = useState({
    products: 0,
    categories: 0,
    users: 0,
    blogs: 0,
    customItems: 0,
    orders: 0,
  });
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const loadSummary = async () => {
    setLoading(true);
    try {
      const [products, categories, users, blogs, customItems, allOrders] =
        await Promise.all([
          ProductModel.findAll(),
          CategoryModel.findAll(),
          UserModel.findAll(),
          BlogModel.findAll(),
          CustomItemModel.findAll(),
          OrderModel.findAll(),
        ]);

      setCounts({
        products: products.length,
        categories: categories.length,
        users: users.length,
        blogs: blogs.length,
        customItems: customItems.length,
        orders: allOrders.length,
      });
      setOrders(allOrders);
    } catch {
      // Handle empty or restricted Firestore gracefully
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadSummary();
  }, []);

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    const res = await CheckoutController.updateOrderStatus(orderId, status);
    if (res.success) {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status } : o))
      );
    }
  };

  return (
    <div>
      <div className={styles.headerBar}>
        <div>
          <h1 className={styles.pageTitle}>Admin Dashboard</h1>
          <p className={styles.pageSubtitle}>
            Ringkasan katalog, user terdaftar, blog, custom product, order &amp; pembayaran
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link href="/admin/orders" className={styles.secondaryBtn}>
            Kelola Orders &amp; Payments
          </Link>
          <Link href="/admin/products" className={styles.primaryBtn}>
            + Kelola Produk
          </Link>
        </div>
      </div>

      <section className={styles.kpiGrid}>
        <Link href="/admin/products" className={styles.kpiCard}>
          <p className={styles.kpiLabel}>Products</p>
          <p className={styles.kpiValue}>{counts.products}</p>
        </Link>
        <Link href="/admin/categories" className={styles.kpiCard}>
          <p className={styles.kpiLabel}>Categories</p>
          <p className={styles.kpiValue}>{counts.categories}</p>
        </Link>
        <Link href="/admin/users" className={styles.kpiCard}>
          <p className={styles.kpiLabel}>Users</p>
          <p className={styles.kpiValue}>{counts.users}</p>
        </Link>
        <Link href="/admin/blogs" className={styles.kpiCard}>
          <p className={styles.kpiLabel}>Blogs</p>
          <p className={styles.kpiValue}>{counts.blogs}</p>
        </Link>
        <Link href="/admin/custom-products" className={styles.kpiCard}>
          <p className={styles.kpiLabel}>Custom Items</p>
          <p className={styles.kpiValue}>{counts.customItems}</p>
        </Link>
        <Link href="/admin/orders" className={styles.kpiCard}>
          <p className={styles.kpiLabel}>Orders</p>
          <p className={styles.kpiValue}>{counts.orders}</p>
        </Link>
      </section>

      <section>
        <div className={styles.headerBar} style={{ marginBottom: 12 }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem' }}>
            Recent Orders &amp; Payments
          </h2>
          <Link href="/admin/orders" className={styles.secondaryBtn}>
            Lihat Semua ({orders.length})
          </Link>
        </div>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Penerima</th>
                <th>Total</th>
                <th>Metode</th>
                <th>Bukti</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6}>Memuat data pesanan...</td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={6}>Belum ada pesanan di Firestore.</td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <Link href={`/orders/${order.id}`} style={{ textDecoration: 'underline' }}>
                        {order.id}
                      </Link>
                    </td>
                    <td>{order.address.recipientName}</td>
                    <td>{formatCurrency(order.totalAmount)}</td>
                    <td>{order.paymentMethod.provider}</td>
                    <td>
                      {order.paymentProofUrl ? (
                        <a
                          href={order.paymentProofUrl}
                          target="_blank"
                          rel="noreferrer"
                          style={{ color: '#2f6b48', fontWeight: 700 }}
                        >
                          Lihat Bukti
                        </a>
                      ) : (
                        '-'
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
                        style={{ minWidth: 130 }}
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
