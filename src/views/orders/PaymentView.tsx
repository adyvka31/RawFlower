'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { formatCurrency } from '@/lib/format';
import type { Order } from '@/models';
import { StorefrontShell } from '@/views/components/StoreShell';
import styles from './OrderViews.module.css';

export function PaymentView({ orderId }: { orderId: string }) {
  const router = useRouter();
  const { user } = useAuth();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [proofFile, setProofFile] = useState<File | undefined>();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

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

  const handleConfirm = async () => {
    setError('');
    setSubmitting(true);

    const { CheckoutController } = await import(
      '@/controllers/Checkout.controller'
    );
    const res = await CheckoutController.confirmPayment(orderId, {
      proofFile,
      userId: user?.uid,
    });

    setSubmitting(false);
    if (!res.success) {
      setError(res.error ?? 'Gagal mengonfirmasi pembayaran.');
      return;
    }

    router.push(`/orders/${orderId}`);
  };

  return (
    <StorefrontShell>
      <main className={`container ${styles.pageWrap}`}>
        <div className={styles.paymentBox}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2.25rem' }}>
            Pembayaran Pesanan
          </h1>

          {loading ? (
            <p>Memuat detail pembayaran...</p>
          ) : (
            <>
              <div className={styles.vaHighlight}>
                <p style={{ fontSize: '0.75rem', color: '#755b4d' }}>
                  Transaction ID: <strong>{orderId}</strong>
                </p>
                <p style={{ marginTop: 6, fontSize: '0.875rem' }}>
                  Metode: <strong>{order?.paymentMethod.provider ?? 'Bank BCA'}</strong>
                </p>
                <p style={{ marginTop: 6, fontSize: '1.35rem', fontWeight: 700 }}>
                  Total Tagihan:{' '}
                  {formatCurrency(order?.totalAmount ?? 90000)}
                </p>
                <p style={{ marginTop: 8, fontSize: '0.8rem', color: '#755b4d' }}>
                  No. Virtual Account / Rekening: <strong>8801 2345 6789 012</strong>{' '}
                  a.n. RawFlower Atelier
                </p>
              </div>

              <div>
                <label
                  htmlFor="proof-upload"
                  style={{ display: 'block', fontSize: '0.875rem', marginBottom: 8 }}
                >
                  Upload Bukti Pembayaran (Opsional — gambar max 4 MB)
                </label>
                <input
                  id="proof-upload"
                  type="file"
                  accept="image/*"
                  onChange={(e) => setProofFile(e.target.files?.[0])}
                />
              </div>

              {error && (
                <p style={{ color: '#a43737', fontSize: '0.8rem' }}>{error}</p>
              )}

              <button
                type="button"
                className={styles.confirmBtn}
                disabled={submitting}
                onClick={() => void handleConfirm()}
              >
                {submitting ? 'Memverifikasi...' : 'Konfirmasi Pembayaran'}
              </button>
            </>
          )}
        </div>
      </main>
    </StorefrontShell>
  );
}
