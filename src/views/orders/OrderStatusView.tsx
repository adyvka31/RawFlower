'use client';

import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { formatCurrency } from '@/lib/format';
import type { Order, OrderStatus } from '@/models';
import { StorefrontShell } from '@/views/components/StoreShell';
import styles from './OrderViews.module.css';

const STEPS: Array<{ label: string; matches: OrderStatus[] }> = [
  { label: 'Ordered', matches: ['pending', 'paid'] },
  { label: 'Processing', matches: ['preparing'] },
  { label: 'Shipped', matches: ['shipping'] },
  { label: 'Delivered', matches: ['delivered'] },
];

function getGreeting(status?: OrderStatus): string {
  switch (status) {
    case 'delivered':
      return 'Ding dong! 🎁 Your order has arrived. Enjoy!';
    case 'shipping':
      return 'On the way! 🚚 Your bouquet is being delivered.';
    case 'preparing':
      return 'Handcrafting your blooms! 🌸 We are preparing your order.';
    default:
      return 'Thank you! 💐 Your order has been received.';
  }
}

export function OrderStatusView({ orderId }: { orderId: string }) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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
  }, [orderId]);

  const currentStatus: OrderStatus = order?.status ?? 'delivered';
  const activeStepIndex = Math.max(
    0,
    STEPS.findIndex((s) => s.matches.includes(currentStatus))
  );

  const primaryItem = order?.items[0];
  const totalQty = order?.items.reduce((sum, i) => sum + i.quantity, 0) ?? 1;

  return (
    <StorefrontShell>
      <main className={`container ${styles.pageWrap}`}>
        <h1 className={styles.statusGreeting}>{getGreeting(currentStatus)}</h1>

        {/* 4-Step Progress Bar */}
        <div className={styles.tracker} aria-label="Order progress">
          <div className={styles.trackerLine} />
          {STEPS.map((step, idx) => {
            const isCompletedOrCurrent = idx <= activeStepIndex;
            return (
              <div key={step.label} className={styles.stepItem}>
                <span
                  className={`${styles.stepCircle} ${
                    isCompletedOrCurrent ? styles.stepCircleActive : ''
                  }`}
                >
                  {isCompletedOrCurrent && <Check size={18} strokeWidth={2.5} />}
                </span>
                <span className={styles.stepLabel}>{step.label}</span>
              </div>
            );
          })}
        </div>

        {/* Receipt Card */}
        {loading ? (
          <p style={{ textAlign: 'center' }}>Memuat status pesanan...</p>
        ) : (
          <section className={styles.receiptCard}>
            <div className={styles.receiptTop}>
              <img
                src={primaryItem?.imageUrl || '/logo.webp'}
                alt={primaryItem?.name || 'Sunny Flower Bouquet'}
                className={styles.receiptPhoto}
              />

              <div>
                <div className={styles.receiptItemHead}>
                  <h2 className={styles.receiptItemTitle}>
                    {primaryItem?.name ?? 'Sunny Flower Bouquet'}
                  </h2>
                  <span className={styles.receiptItemPrice}>
                    {formatCurrency(order?.subtotal ?? 350000)}
                  </span>
                </div>

                <div className={styles.receiptMeta}>
                  <p>Transaction ID: {order?.id ?? orderId}</p>
                  <p>
                    QTY :{' '}
                    {primaryItem?.kind === 'custom_bouquet'
                      ? 'Custom Bouquet'
                      : `${totalQty} Item`}
                  </p>
                  <p>
                    Type:{' '}
                    {primaryItem?.selectedColorName ?? 'Brown Scrap Bouquet'}
                  </p>
                </div>
              </div>
            </div>

            <div className={styles.receiptMiddle}>
              <div>
                <h3 className={styles.middleHeading}>Shipping Address</h3>
                <p className={styles.addressLines}>
                  {order?.address.recipientName ?? 'Customer RawFlower'}
                  <br />
                  {order?.address.street ?? 'Jl. Kemang Raya No. 12'}
                  <br />
                  {order?.address.city ?? 'Jakarta Selatan'}{' '}
                  {order?.address.postalCode ?? '12730'}
                  <br />
                  {order?.address.phone ?? '+62 812-3456-7890'}
                </p>
              </div>

              <div>
                <h3 className={styles.middleHeading}>
                  Paid with{' '}
                  <span style={{ fontWeight: 400 }}>
                    {order?.paymentMethod.provider ?? 'Debit card'}
                  </span>
                </h3>
                <div className={styles.costLines}>
                  <div className={styles.costRow}>
                    <span>Subtotal</span>
                    <span>{formatCurrency(order?.subtotal ?? 350000)}</span>
                  </div>
                  <div className={styles.costRow}>
                    <span>Shipping</span>
                    <span>{formatCurrency(order?.shippingCost ?? 10000)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className={styles.receiptBottom}>
              <span className={styles.totalLabel}>
                Total ( {totalQty} Item )
              </span>
              <span className={styles.totalAmount}>
                {formatCurrency(order?.totalAmount ?? 360000)}
              </span>
            </div>
          </section>
        )}
      </main>
    </StorefrontShell>
  );
}
