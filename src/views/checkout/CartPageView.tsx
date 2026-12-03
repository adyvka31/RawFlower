'use client';

import Link from 'next/link';
import { Trash2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { formatCurrency } from '@/lib/format';
import { StorefrontShell } from '@/views/components/StoreShell';
import styles from './CheckoutView.module.css';

export function CartPageView() {
  const { user } = useAuth();
  const { items, total, updateQuantity, removeItem } = useCart();

  return (
    <StorefrontShell>
      <main className="container" style={{ paddingBlock: '3rem 5rem' }}>
        <h1 className={styles.checkoutTitle} style={{ marginBottom: '1.5rem' }}>
          Shopping Cart
        </h1>

        {!user ? (
          <div className={styles.card}>
            <p style={{ marginBottom: '1rem' }}>
              Silakan masuk terlebih dahulu untuk melihat keranjang belanja Anda.
            </p>
            <Link href="/auth/signin" className={styles.submitBtn}>
              Sign In
            </Link>
          </div>
        ) : items.length === 0 ? (
          <div className={styles.card}>
            <p style={{ marginBottom: '1rem' }}>
              Keranjang belanja Anda masih kosong.
            </p>
            <Link href="/shop" className={styles.submitBtn}>
              Explore Shop
            </Link>
          </div>
        ) : (
          <>
            <table className={styles.cartTable}>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Price</th>
                  <th>Quantity</th>
                  <th>Total</th>
                  <th>Remove</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className={styles.detailItemCell}>
                        <img
                          src={item.imageUrl || '/logo.webp'}
                          alt={item.name}
                          className={styles.detailThumb}
                        />
                        <div>
                          <strong>{item.name}</strong>
                          <div style={{ fontSize: 12, color: '#755b4d' }}>
                            {item.kind === 'custom_bouquet'
                              ? `${item.customItems?.length ?? 0} custom elements`
                              : item.selectedColorName || 'Standard Bouquet'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>{formatCurrency(item.unitPrice)}</td>
                    <td>
                      <div style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
                        <button
                          type="button"
                          onClick={() =>
                            void updateQuantity(item.id, item.quantity - 1)
                          }
                        >
                          −
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() =>
                            void updateQuantity(item.id, item.quantity + 1)
                          }
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td>
                      <strong>{formatCurrency(item.unitPrice * item.quantity)}</strong>
                    </td>
                    <td>
                      <button
                        type="button"
                        aria-label={`Remove ${item.name}`}
                        onClick={() => void removeItem(item.id)}
                        style={{ color: '#a43737' }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className={styles.card} style={{ marginTop: '1.5rem' }}>
              <div className={styles.summaryBlock}>
                <div className={`${styles.summaryLine} ${styles.summaryGrand}`}>
                  <span>Total</span>
                  <span>{formatCurrency(total)}</span>
                </div>
              </div>
              <div className={styles.submitRow}>
                <Link href="/checkout" className={styles.submitBtn}>
                  Proceed to Checkout
                </Link>
              </div>
            </div>
          </>
        )}
      </main>
    </StorefrontShell>
  );
}
