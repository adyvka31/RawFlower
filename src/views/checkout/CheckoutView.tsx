'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { MapPin } from 'lucide-react';
import { ASSETS } from '@/config/assets';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { formatCurrency } from '@/lib/format';
import type { PaymentMethod, ShippingAddress, ShippingOption } from '@/models';
import styles from './CheckoutView.module.css';

const COURIER_OPTIONS: ShippingOption[] = [
  {
    courier: 'RawFlower Express',
    service: 'Same-Day Hand Delivery',
    cost: 10000,
    estimatedDays: 'Hari ini (2-4 jam)',
  },
  {
    courier: 'GoSend Instant',
    service: 'Instant Bike Courier',
    cost: 22000,
    estimatedDays: '1-2 jam',
  },
  {
    courier: 'JNE Regular',
    service: 'Boxed Bouquet Delivery',
    cost: 15000,
    estimatedDays: '1-2 hari',
  },
];

const BANKS = ['Bank BCA', 'Bank Mandiri', 'Bank BSI'];

export function CheckoutView() {
  const router = useRouter();
  const { user, profile } = useAuth();
  const { items, total, clearCart } = useCart();

  const [editingAddress, setEditingAddress] = useState(false);
  const [address, setAddress] = useState<ShippingAddress>({
    recipientName: profile?.name || user?.displayName || 'Pelanggan RawFlower',
    phone: profile?.phone || '+62 812-3456-7890',
    street: profile?.address || 'Jl. Kemang Raya No. 12, Jakarta Selatan',
    city: 'Jakarta Selatan',
    postalCode: '12730',
  });

  const [selectedCourier, setSelectedCourier] = useState<ShippingOption>(
    COURIER_OPTIONS[0]
  );
  const [payType, setPayType] = useState<PaymentMethod['type']>('bank_transfer');
  const [bankProvider, setBankProvider] = useState('Bank BCA');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const grandTotal = total + selectedCourier.cost;

  const handlePlaceOrder = async () => {
    if (!user) {
      router.push('/auth/signin');
      return;
    }
    setError('');
    setSubmitting(true);

    const paymentMethod: PaymentMethod =
      payType === 'bank_transfer'
        ? { type: 'bank_transfer', provider: bankProvider }
        : payType === 'ewallet'
          ? { type: 'ewallet', provider: bankProvider }
          : { type: payType, provider: payType.toUpperCase() };

    const { CheckoutController } = await import(
      '@/controllers/Checkout.controller'
    );
    const res = await CheckoutController.createOrder(user.uid, {
      items,
      address,
      shipping: selectedCourier,
      paymentMethod,
    });

    setSubmitting(false);
    if (!res.success || !res.data) {
      setError(res.error ?? 'Gagal membuat pesanan.');
      return;
    }

    await clearCart();
    router.push(`/payment/${res.data.id}`);
  };

  if (!user) {
    return (
      <div className={styles.parchmentPage}>
        <Image
          src={ASSETS.textures.parchmentBg.image}
          alt={ASSETS.textures.parchmentBg.alt}
          className={styles.parchmentBg}
        />
        <div className={`container ${styles.contentWrap}`}>
          <div className={styles.card}>
            <h1 className={styles.checkoutTitle} style={{ marginBottom: 12 }}>
              Checkout Product
            </h1>
            <p style={{ marginBottom: 16 }}>
              Silakan masuk terlebih dahulu untuk melanjutkan checkout.
            </p>
            <Link href="/auth/signin" className={styles.submitBtn}>
              Sign In
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.parchmentPage}>
      <Image
        src={ASSETS.textures.parchmentBg.image}
        alt={ASSETS.textures.parchmentBg.alt}
        className={styles.parchmentBg}
      />

      <main className={`container ${styles.contentWrap}`}>
        <header className={styles.checkoutHeader}>
          <Link href="/">
            <Image
              src={ASSETS.brand.logo.image}
              alt={ASSETS.brand.logo.alt}
              width={52}
              height={52}
            />
          </Link>
          <h1 className={styles.checkoutTitle}>Checkout Product</h1>
        </header>

        {/* 1. Shipping Address Card */}
        <section className={`${styles.card} ${styles.envelopeCard}`}>
          <div className={styles.envelopeStripe} />
          <h2 className={styles.addressHeading}>
            <MapPin size={16} />
            <span>Alamat Pengiriman</span>
          </h2>

          <div className={styles.addressSummaryRow}>
            <strong>
              {address.recipientName} ({address.phone})
            </strong>
            <span className={styles.addressText}>
              {address.street}, {address.city} {address.postalCode}
            </span>
            <button
              type="button"
              className={styles.editToggleBtn}
              onClick={() => setEditingAddress((prev) => !prev)}
            >
              {editingAddress ? 'Simpan' : 'Ubah'}
            </button>
          </div>

          {editingAddress && (
            <div className={styles.addressFormGrid}>
              <input
                type="text"
                value={address.recipientName}
                onChange={(e) =>
                  setAddress((p) => ({ ...p, recipientName: e.target.value }))
                }
                placeholder="Nama Penerima"
                className={styles.input}
              />
              <input
                type="tel"
                value={address.phone}
                onChange={(e) =>
                  setAddress((p) => ({ ...p, phone: e.target.value }))
                }
                placeholder="Nomor Telepon"
                className={styles.input}
              />
              <input
                type="text"
                value={address.street}
                onChange={(e) =>
                  setAddress((p) => ({ ...p, street: e.target.value }))
                }
                placeholder="Alamat Lengkap"
                className={`${styles.input} ${styles.fullSpan}`}
              />
              <input
                type="text"
                value={address.city}
                onChange={(e) =>
                  setAddress((p) => ({ ...p, city: e.target.value }))
                }
                placeholder="Kota"
                className={styles.input}
              />
              <input
                type="text"
                value={address.postalCode}
                onChange={(e) =>
                  setAddress((p) => ({ ...p, postalCode: e.target.value }))
                }
                placeholder="Kode Pos"
                className={styles.input}
              />
            </div>
          )}
        </section>

        {/* 2. Produk Dipesan & Detail */}
        <section className={styles.productSplit}>
          <div className={styles.card} style={{ marginBottom: 0 }}>
            <h2 className={styles.cardSectionTitle}>Produk Dipesan</h2>
            <img
              src={items[0]?.imageUrl || '/logo.webp'}
              alt={items[0]?.name || 'Produk RawFlower'}
              className={styles.mainProductImg}
            />
          </div>

          <div className={styles.card} style={{ marginBottom: 0 }}>
            <h2 className={styles.cardSectionTitle}>Detail</h2>
            <div className={styles.detailTableHeader}>
              <span>Item</span>
              <span>Harga Satuan</span>
              <span>Jumlah</span>
              <span>Subtotal Produk</span>
            </div>

            {items.length === 0 ? (
              <p style={{ paddingBlock: '1rem', fontSize: '0.875rem' }}>
                Keranjang kosong. <Link href="/shop">Kembali ke Shop</Link>
              </p>
            ) : (
              items.map((item) => (
                <div key={item.id} className={styles.detailRow}>
                  <div className={styles.detailItemCell}>
                    <img
                      src={item.imageUrl || '/logo.webp'}
                      alt={item.name}
                      className={styles.detailThumb}
                    />
                    <span>{item.name}</span>
                  </div>
                  <span>{formatCurrency(item.unitPrice)}</span>
                  <span>{item.quantity}</span>
                  <span>{formatCurrency(item.unitPrice * item.quantity)}</span>
                </div>
              ))
            )}

            <div className={styles.detailTotalRow}>
              <span>Total Pesanan :</span>
              <span>{formatCurrency(total)}</span>
            </div>
          </div>
        </section>

        {/* 3. Courier Selection Card */}
        <section className={styles.card}>
          <h2 className={styles.cardSectionTitle}>Pengiriman</h2>
          <div className={styles.courierGrid}>
            {COURIER_OPTIONS.map((opt) => {
              const active = selectedCourier.courier === opt.courier;
              return (
                <button
                  key={opt.courier}
                  type="button"
                  onClick={() => setSelectedCourier(opt)}
                  className={`${styles.courierOption} ${
                    active ? styles.courierOptionActive : ''
                  }`}
                >
                  <div style={{ fontWeight: 700, fontSize: '0.875rem' }}>
                    {opt.courier}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#755b4d' }}>
                    {opt.service} · {opt.estimatedDays}
                  </div>
                  <div style={{ fontWeight: 700, marginTop: 6, fontSize: '0.875rem' }}>
                    {formatCurrency(opt.cost)}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* 4. Metode Pembayaran & Total */}
        <section className={styles.card}>
          <div className={styles.paymentRow}>
            <span style={{ fontWeight: 600, minWidth: 160 }}>
              Metode Pembayaran
            </span>
            <button
              type="button"
              onClick={() => {
                setPayType('ewallet');
                setBankProvider('GoPay');
              }}
              className={`${styles.payTypeBtn} ${
                payType === 'ewallet' && bankProvider === 'GoPay'
                  ? styles.payTypeActive
                  : ''
              }`}
            >
              gopay
            </button>
            <button
              type="button"
              onClick={() => {
                setPayType('ewallet');
                setBankProvider('DANA');
              }}
              className={`${styles.payTypeBtn} ${
                payType === 'ewallet' && bankProvider === 'DANA'
                  ? styles.payTypeActive
                  : ''
              }`}
            >
              DANA
            </button>
            <button
              type="button"
              onClick={() => {
                setPayType('bank_transfer');
                if (!BANKS.includes(bankProvider)) setBankProvider('Bank BCA');
              }}
              className={`${styles.payTypeBtn} ${
                payType === 'bank_transfer' ? styles.payTypeActive : ''
              }`}
            >
              Transfer Bank
            </button>
          </div>

          {payType === 'bank_transfer' && (
            <div style={{ display: 'flex', gap: '3rem', alignItems: 'flex-start' }}>
              <span style={{ fontSize: '0.875rem', minWidth: 130 }}>Pilih Bank</span>
              <div className={styles.bankList}>
                {BANKS.map((bank) => (
                  <label key={bank} className={styles.bankRow}>
                    <input
                      type="radio"
                      name="bank"
                      checked={bankProvider === bank}
                      onChange={() => setBankProvider(bank)}
                    />
                    <span className={styles.bankBadge}>
                      {bank.replace('Bank ', '')}
                    </span>
                    <span>{bank}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          <div className={styles.summaryBlock}>
            <div className={styles.summaryLine}>
              <span>Subtotal Produk</span>
              <span>{formatCurrency(total)}</span>
            </div>
            <div className={styles.summaryLine}>
              <span>Subtotal Pengiriman</span>
              <span>{formatCurrency(selectedCourier.cost)}</span>
            </div>
            <div className={`${styles.summaryLine} ${styles.summaryGrand}`}>
              <span>Total Pembayaran</span>
              <span>{formatCurrency(grandTotal)}</span>
            </div>
          </div>

          <div className={styles.submitRow}>
            <button
              type="button"
              className={styles.submitBtn}
              disabled={submitting || items.length === 0}
              onClick={() => void handlePlaceOrder()}
            >
              {submitting ? 'Memproses...' : 'Buat Pesanan'}
            </button>
          </div>
          {error && <p className={styles.errorText}>{error}</p>}
        </section>
      </main>
    </div>
  );
}
