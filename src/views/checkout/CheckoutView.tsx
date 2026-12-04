'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  CreditCard,
  FileText,
  Flower2,
  Hash,
  Lock,
  MapPin,
  Pencil,
  Phone,
  QrCode,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
  User,
  Wallet,
  Zap,
} from 'lucide-react';
import { ASSETS } from '@/config/assets';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { formatCurrency } from '@/lib/format';
import { isNonEmpty } from '@/lib/validators';
import type {
  CartItem,
  PaymentMethod,
  ShippingAddress,
  ShippingOption,
} from '@/models';
import { ScrollReveal } from '@/views/components/ScrollReveal';
import { StorefrontShell } from '@/views/components/StoreShell';
import styles from './CheckoutView.module.css';

interface CourierChoice extends ShippingOption {
  badge: string;
  icon: 'zap' | 'truck' | 'package';
}

const COURIER_OPTIONS: CourierChoice[] = [
  {
    courier: 'RawFlower Express',
    service: 'Same-Day Hand Delivery',
    cost: 10000,
    estimatedDays: 'Hari ini · 2–4 jam',
    badge: 'Rekomendasi Atelier',
    icon: 'truck',
  },
  {
    courier: 'GoSend Instant',
    service: 'Instant Bike Courier',
    cost: 22000,
    estimatedDays: 'Kilat · 1–2 jam',
    badge: 'Tercepat',
    icon: 'zap',
  },
  {
    courier: 'JNE Regular',
    service: 'Boxed Bouquet Delivery',
    cost: 15000,
    estimatedDays: 'Reguler · 1–2 hari',
    badge: 'Hemat',
    icon: 'package',
  },
];

const PAYMENT_CHANNELS = [
  {
    id: 'bank_transfer' as const,
    label: 'Transfer Bank',
    desc: 'Virtual Account BCA, Mandiri, BSI',
    icon: Building2,
  },
  {
    id: 'qris' as const,
    label: 'QRIS',
    desc: 'Scan QR dari semua e-wallet & m-banking',
    icon: QrCode,
  },
  {
    id: 'gopay' as const,
    label: 'GoPay',
    desc: 'Pembayaran instan aplikasi Gojek',
    icon: Wallet,
  },
  {
    id: 'dana' as const,
    label: 'DANA',
    desc: 'Pembayaran instan dompet digital DANA',
    icon: CreditCard,
  },
];

const BANKS = [
  { code: 'BCA', name: 'Bank BCA', note: 'Verifikasi otomatis Virtual Account' },
  { code: 'MANDIRI', name: 'Bank Mandiri', note: 'Mendukung Livin’ & ATM Mandiri' },
  { code: 'BSI', name: 'Bank BSI', note: 'Transfer syariah bebas biaya admin' },
];

type ChannelSelection = (typeof PAYMENT_CHANNELS)[number]['id'];

interface CheckoutStateCardProps {
  icon: ReactNode;
  title: string;
  description: string;
  primaryHref: string;
  primaryLabel: string;
  secondaryHref: string;
  secondaryLabel: string;
}

function CheckoutStateCard({
  icon,
  title,
  description,
  primaryHref,
  primaryLabel,
  secondaryHref,
  secondaryLabel,
}: CheckoutStateCardProps) {
  return (
    <ScrollReveal staggerIndex={1}>
      <div className={styles.stateCard}>
        <div className={styles.stateIconWrap} aria-hidden="true">
          {icon}
        </div>
        <h2 className={styles.stateHeading}>{title}</h2>
        <p className={styles.stateCopy}>{description}</p>
        <div className={styles.stateActions}>
          <Link href={primaryHref} data-pos-btn className={styles.statePrimaryBtn}>
            <span>{primaryLabel}</span>
            <ArrowRight size={14} />
          </Link>
          <Link href={secondaryHref} data-pos-btn className={styles.stateSecondaryBtn}>
            <span>{secondaryLabel}</span>
          </Link>
        </div>
      </div>
    </ScrollReveal>
  );
}

function CourierIcon({ kind }: { kind: CourierChoice['icon'] }) {
  if (kind === 'zap') return <Zap size={15} />;
  if (kind === 'package') return <ShoppingBag size={15} />;
  return <Truck size={15} />;
}

interface AddressSectionProps {
  address: ShippingAddress;
  editing: boolean;
  onToggleEdit: () => void;
  onChangeField: (field: keyof ShippingAddress, value: string) => void;
}

function AddressSection({
  address,
  editing,
  onToggleEdit,
  onChangeField,
}: AddressSectionProps) {
  const notesLength = address.notes?.length ?? 0;

  return (
    <section className={`${styles.atelierCard} ${styles.envelopeCard}`}>
      <div className={styles.envelopeStripe} aria-hidden="true" />

      <div className={styles.cardHeaderRow}>
        <div className={styles.cardTitleGroup}>
          <span className={styles.stepIconBadge} aria-hidden="true">
            <MapPin size={16} />
          </span>
          <div>
            <p className={styles.cardStepEyebrow}>Langkah 01</p>
            <h2 className={styles.cardTitle}>Alamat Pengiriman</h2>
          </div>
        </div>

        <button
          type="button"
          className={styles.editToggleBtn}
          onClick={onToggleEdit}
        >
          {editing ? <Check size={13} /> : <Pencil size={13} />}
          <span>{editing ? 'Selesai Ubah' : 'Ubah Alamat'}</span>
        </button>
      </div>

      <div className={styles.addressPreviewBox}>
        <div className={styles.addressPreviewTop}>
          <strong className={styles.recipientName}>{address.recipientName}</strong>
          <span className={styles.phoneBadge}>{address.phone}</span>
        </div>
        <p className={styles.addressText}>
          {address.street}, {address.city} {address.postalCode}
        </p>
      </div>

      {editing && (
        <div className={styles.addressFormGrid}>
          <label className={styles.field}>
            <span className={styles.fieldLabel}>Nama Penerima</span>
            <div className={styles.inputWrap}>
              <User size={14} className={styles.inputIcon} />
              <input
                type="text"
                value={address.recipientName}
                onChange={(e) => onChangeField('recipientName', e.target.value)}
                placeholder="Nama lengkap penerima"
                className={styles.input}
              />
            </div>
          </label>

          <label className={styles.field}>
            <span className={styles.fieldLabel}>Nomor Telepon / WhatsApp</span>
            <div className={styles.inputWrap}>
              <Phone size={14} className={styles.inputIcon} />
              <input
                type="tel"
                value={address.phone}
                onChange={(e) => onChangeField('phone', e.target.value)}
                placeholder="+62 812-3456-7890"
                className={styles.input}
              />
            </div>
          </label>

          <label className={`${styles.field} ${styles.fullSpan}`}>
            <span className={styles.fieldLabel}>Alamat Lengkap</span>
            <div className={styles.inputWrap}>
              <MapPin size={14} className={styles.inputIcon} />
              <input
                type="text"
                value={address.street}
                onChange={(e) => onChangeField('street', e.target.value)}
                placeholder="Nama jalan, nomor rumah, patokan"
                className={styles.input}
              />
            </div>
          </label>

          <label className={styles.field}>
            <span className={styles.fieldLabel}>Kota / Kabupaten</span>
            <div className={styles.inputWrap}>
              <Building2 size={14} className={styles.inputIcon} />
              <input
                type="text"
                value={address.city}
                onChange={(e) => onChangeField('city', e.target.value)}
                placeholder="Jakarta Selatan"
                className={styles.input}
              />
            </div>
          </label>

          <label className={styles.field}>
            <span className={styles.fieldLabel}>Kode Pos</span>
            <div className={styles.inputWrap}>
              <Hash size={14} className={styles.inputIcon} />
              <input
                type="text"
                value={address.postalCode}
                onChange={(e) => onChangeField('postalCode', e.target.value)}
                placeholder="12730"
                className={styles.input}
              />
            </div>
          </label>
        </div>
      )}

      <div className={styles.notesBlock}>
        <label className={styles.field}>
          <div className={styles.notesHeader}>
            <span className={styles.fieldLabel}>
              <FileText size={12} style={{ display: 'inline', marginRight: 5 }} />
              Pesan Kartu Ucapan &amp; Catatan Kurir (Opsional)
            </span>
            <span className={styles.charCount}>{notesLength}/200</span>
          </div>
          <textarea
            maxLength={200}
            rows={2}
            value={address.notes ?? ''}
            onChange={(e) => onChangeField('notes', e.target.value)}
            placeholder="Tulis ucapan personal untuk dicetak pada kartu RawFlower atau instruksi pengantaran..."
            className={styles.textarea}
          />
        </label>
      </div>
    </section>
  );
}

interface OrderSummaryAsideProps {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  selectedCourier: CourierChoice;
  grandTotal: number;
  submitting: boolean;
  error: string;
  onPlaceOrder: () => void;
}

function OrderSummaryAside({
  items,
  itemCount,
  subtotal,
  selectedCourier,
  grandTotal,
  submitting,
  error,
  onPlaceOrder,
}: OrderSummaryAsideProps) {
  return (
    <aside className={styles.summaryCard}>
      <Image
        src={ASSETS.textures.popularCardFrame.image}
        alt=""
        aria-hidden="true"
        sizes="(max-width: 960px) 92vw, 420px"
        className={styles.summaryFrameBg}
      />

      <div className={styles.summaryInner}>
        <div className={styles.summaryHead}>
          <h2 className={styles.summaryTitle}>Order Summary</h2>
          <span className={styles.countPill}>{itemCount} Buket</span>
        </div>

        <div className={styles.itemPreviewList}>
          {items.map((item) => {
            const isCustom = item.kind === 'custom_bouquet';
            return (
              <div key={item.id} className={styles.previewItemRow}>
                <img
                  src={item.imageUrl || '/logo.webp'}
                  alt={item.name}
                  className={styles.previewThumb}
                />
                <div className={styles.previewMeta}>
                  <p className={styles.previewName}>{item.name}</p>
                  <p className={styles.previewSub}>
                    {isCustom
                      ? `Custom Bouquet (${item.customItems?.length ?? 0} elemen)`
                      : item.selectedColorName || 'Standard Wrap'}
                    {' · '}
                    {item.quantity}× {formatCurrency(item.unitPrice)}
                  </p>
                </div>
                <span className={styles.previewLineTotal}>
                  {formatCurrency(item.unitPrice * item.quantity)}
                </span>
              </div>
            );
          })}
        </div>

        <div className={styles.summaryLines}>
          <div className={styles.summaryRow}>
            <span>Subtotal Produk ({itemCount} buket)</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>
          <div className={styles.summaryRow}>
            <span>Ongkos Kirim ({selectedCourier.courier})</span>
            <span>{formatCurrency(selectedCourier.cost)}</span>
          </div>
          <div className={styles.summaryRow}>
            <span>Kartu Ucapan Personal</span>
            <span className={styles.summaryFreeTag}>Gratis</span>
          </div>
        </div>

        <div className={styles.summaryDivider} aria-hidden="true" />

        <div className={styles.grandRow}>
          <span className={styles.grandLabel}>Total Pembayaran</span>
          <span className={styles.grandValue}>{formatCurrency(grandTotal)}</span>
        </div>

        {error && (
          <div className={styles.errorBanner} role="alert">
            <AlertCircle size={15} />
            <span>{error}</span>
          </div>
        )}

        <button
          type="button"
          className={styles.submitBtn}
          disabled={submitting || items.length === 0}
          onClick={onPlaceOrder}
        >
          <span>{submitting ? 'Memproses Pesanan...' : 'Buat Pesanan & Bayar'}</span>
          <ArrowRight size={15} />
        </button>

        <div className={styles.trustStrip}>
          <div className={styles.trustItem}>
            <Flower2 size={14} className={styles.trustIcon} />
            <span>Dirangkai segar di hari pengiriman</span>
          </div>
          <div className={styles.trustItem}>
            <Sparkles size={14} className={styles.trustIcon} />
            <span>Foto hasil rangkaian dikirim sebelum kurir berangkat</span>
          </div>
          <div className={styles.trustItem}>
            <ShieldCheck size={14} className={styles.trustIcon} />
            <span>Transaksi aman &amp; terverifikasi</span>
          </div>
        </div>
      </div>
    </aside>
  );
}

export function CheckoutView() {
  const router = useRouter();
  const { user, profile } = useAuth();
  const { items, total, itemCount, clearCart } = useCart();

  const [editingAddress, setEditingAddress] = useState(false);
  const [addressOverrides, setAddressOverrides] = useState<Partial<ShippingAddress>>({});
  const [selectedCourier, setSelectedCourier] = useState<CourierChoice>(
    COURIER_OPTIONS[0]
  );
  const [channel, setChannel] = useState<ChannelSelection>('bank_transfer');
  const [bankProvider, setBankProvider] = useState('Bank BCA');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const address: ShippingAddress = {
    recipientName:
      addressOverrides.recipientName ??
      (profile?.name || user?.displayName || 'Pelanggan RawFlower'),
    phone: addressOverrides.phone ?? (profile?.phone || '+62 812-3456-7890'),
    street:
      addressOverrides.street ??
      (profile?.address || 'Jl. Kemang Raya No. 12, Jakarta Selatan'),
    city: addressOverrides.city ?? 'Jakarta Selatan',
    postalCode: addressOverrides.postalCode ?? '12730',
    notes: addressOverrides.notes ?? '',
  };

  const updateAddressField = (field: keyof ShippingAddress, value: string) => {
    setAddressOverrides((prev) => ({ ...prev, [field]: value }));
  };

  const grandTotal = total + selectedCourier.cost;

  const resolvePaymentMethod = (): PaymentMethod => {
    if (channel === 'bank_transfer') {
      return { type: 'bank_transfer', provider: bankProvider };
    }
    if (channel === 'qris') {
      return { type: 'qris', provider: 'QRIS' };
    }
    return {
      type: 'ewallet',
      provider: channel === 'gopay' ? 'GoPay' : 'DANA',
    };
  };

  const handlePlaceOrder = async () => {
    if (!user) {
      router.push('/auth/signin');
      return;
    }

    if (
      !isNonEmpty(address.recipientName) ||
      !isNonEmpty(address.phone) ||
      !isNonEmpty(address.street) ||
      !isNonEmpty(address.city)
    ) {
      setEditingAddress(true);
      setError('Mohon lengkapi nama penerima, nomor telepon, alamat, dan kota.');
      return;
    }

    setError('');
    setSubmitting(true);

    const { CheckoutController } = await import(
      '@/controllers/Checkout.controller'
    );
    const res = await CheckoutController.createOrder(user.uid, {
      items,
      address,
      shipping: {
        courier: selectedCourier.courier,
        service: selectedCourier.service,
        cost: selectedCourier.cost,
        estimatedDays: selectedCourier.estimatedDays,
      },
      paymentMethod: resolvePaymentMethod(),
    });

    setSubmitting(false);
    if (!res.success || !res.data) {
      setError(res.error ?? 'Gagal membuat pesanan. Silakan coba lagi.');
      return;
    }

    await clearCart();
    router.push(`/payment/${res.data.id}`);
  };

  return (
    <StorefrontShell>
      <div className={styles.checkoutShell}>
        <Image
          src={ASSETS.textures.parchmentBg.image}
          alt=""
          aria-hidden="true"
          sizes="100vw"
          className={styles.checkoutBgTexture}
        />

        <main className={`container ${styles.checkoutContainer}`}>
          <ScrollReveal staggerIndex={0}>
            <nav className={styles.breadcrumbBar} aria-label="Breadcrumb">
              <div className={styles.breadcrumbs}>
                <Link href="/" className={styles.crumbLink}>
                  Home
                </Link>
                <span aria-hidden="true">/</span>
                <Link href="/cart" className={styles.crumbLink}>
                  Cart
                </Link>
                <span aria-hidden="true">/</span>
                <span className={styles.crumbCurrent}>Checkout</span>
              </div>

              <Link href="/cart" className={styles.backLink}>
                <ArrowLeft size={14} />
                <span>Kembali ke Keranjang</span>
              </Link>
            </nav>
          </ScrollReveal>

          <ScrollReveal staggerIndex={1}>
            <header className={styles.headerBlock}>
              <div>
                <p className={styles.eyebrow}>RawFlower Atelier Checkout</p>
                <h1 className={styles.pageTitle}>
                  Checkout <span className={styles.pageTitleItalic}>Order</span>
                </h1>
              </div>

              <ol className={styles.stepStrip} aria-label="Tahapan checkout">
                <li className={`${styles.stepPill} ${styles.stepPillActive}`}>
                  <span>1. Pengiriman</span>
                </li>
                <li className={`${styles.stepPill} ${styles.stepPillActive}`}>
                  <span>2. Pembayaran</span>
                </li>
                <li className={styles.stepPill}>
                  <span>3. Konfirmasi</span>
                </li>
              </ol>
            </header>
          </ScrollReveal>

          {!user ? (
            <CheckoutStateCard
              icon={<Lock size={24} />}
              title="Masuk untuk Melanjutkan Checkout"
              description="Silakan masuk ke akun RawFlower Anda agar pesanan, alamat pengiriman, dan bukti pembayaran tersimpan aman."
              primaryHref="/auth/signin"
              primaryLabel="Sign In"
              secondaryHref="/cart"
              secondaryLabel="Kembali ke Keranjang"
            />
          ) : items.length === 0 ? (
            <CheckoutStateCard
              icon={<ShoppingBag size={24} />}
              title="Keranjang Belanja Anda Kosong"
              description="Tambahkan buket favorit dari katalog atau rangkai buket spesial terlebih dahulu sebelum melakukan checkout."
              primaryHref="/shop"
              primaryLabel="Explore Bouquets"
              secondaryHref="/custom-bouquet"
              secondaryLabel="Custom Studio"
            />
          ) : (
            <div className={styles.checkoutGrid}>
              <div className={styles.leftColumn}>
                <ScrollReveal staggerIndex={1}>
                  <AddressSection
                    address={address}
                    editing={editingAddress}
                    onToggleEdit={() => setEditingAddress((prev) => !prev)}
                    onChangeField={updateAddressField}
                  />
                </ScrollReveal>

                <ScrollReveal staggerIndex={2}>
                  <section className={styles.atelierCard}>
                    <div className={styles.cardHeaderRow}>
                      <div className={styles.cardTitleGroup}>
                        <span className={styles.stepIconBadge} aria-hidden="true">
                          <Truck size={16} />
                        </span>
                        <div>
                          <p className={styles.cardStepEyebrow}>Langkah 02</p>
                          <h2 className={styles.cardTitle}>Layanan Pengiriman</h2>
                        </div>
                      </div>
                    </div>

                    <div className={styles.courierGrid}>
                      {COURIER_OPTIONS.map((opt) => {
                        const active = selectedCourier.courier === opt.courier;
                        return (
                          <button
                            key={opt.courier}
                            type="button"
                            onClick={() => setSelectedCourier(opt)}
                            className={`${styles.courierCard} ${
                              active ? styles.courierCardActive : ''
                            }`}
                          >
                            <div className={styles.courierTopRow}>
                              <span className={styles.courierIconWrap}>
                                <CourierIcon kind={opt.icon} />
                              </span>
                              <span className={styles.courierBadge}>{opt.badge}</span>
                              {active && (
                                <CheckCircle2
                                  size={16}
                                  className={styles.activeCheckIcon}
                                />
                              )}
                            </div>
                            <p className={styles.courierName}>{opt.courier}</p>
                            <p className={styles.courierService}>{opt.service}</p>
                            <div className={styles.courierBottomRow}>
                              <span className={styles.courierEta}>
                                {opt.estimatedDays}
                              </span>
                              <span className={styles.courierCost}>
                                {formatCurrency(opt.cost)}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </section>
                </ScrollReveal>

                <ScrollReveal staggerIndex={3}>
                  <section className={styles.atelierCard}>
                    <div className={styles.cardHeaderRow}>
                      <div className={styles.cardTitleGroup}>
                        <span className={styles.stepIconBadge} aria-hidden="true">
                          <CreditCard size={16} />
                        </span>
                        <div>
                          <p className={styles.cardStepEyebrow}>Langkah 03</p>
                          <h2 className={styles.cardTitle}>Metode Pembayaran</h2>
                        </div>
                      </div>
                    </div>

                    <div className={styles.channelGrid}>
                      {PAYMENT_CHANNELS.map((item) => {
                        const Icon = item.icon;
                        const active = channel === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setChannel(item.id)}
                            className={`${styles.channelCard} ${
                              active ? styles.channelCardActive : ''
                            }`}
                          >
                            <div className={styles.channelTopRow}>
                              <Icon size={16} />
                              {active && (
                                <CheckCircle2
                                  size={15}
                                  className={styles.activeCheckIcon}
                                />
                              )}
                            </div>
                            <span className={styles.channelLabel}>{item.label}</span>
                            <span className={styles.channelDesc}>{item.desc}</span>
                          </button>
                        );
                      })}
                    </div>

                    {channel === 'bank_transfer' ? (
                      <div className={styles.bankSelectorBox}>
                        <p className={styles.subLabel}>Pilih Bank Virtual Account</p>
                        <div className={styles.bankGrid}>
                          {BANKS.map((bank) => {
                            const selected = bankProvider === bank.name;
                            return (
                              <label
                                key={bank.name}
                                className={`${styles.bankOption} ${
                                  selected ? styles.bankOptionActive : ''
                                }`}
                              >
                                <input
                                  type="radio"
                                  name="bank"
                                  checked={selected}
                                  onChange={() => setBankProvider(bank.name)}
                                  className="sr-only"
                                />
                                <span className={styles.bankBadge}>{bank.code}</span>
                                <div className={styles.bankText}>
                                  <span className={styles.bankName}>{bank.name}</span>
                                  <span className={styles.bankNote}>{bank.note}</span>
                                </div>
                                {selected && (
                                  <CheckCircle2
                                    size={16}
                                    className={styles.activeCheckIcon}
                                  />
                                )}
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      <div className={styles.instantPayInfo}>
                        <Sparkles size={15} />
                        <span>
                          Kode pembayaran{' '}
                          <strong>
                            {channel === 'qris'
                              ? 'QRIS'
                              : channel === 'gopay'
                                ? 'GoPay'
                                : 'DANA'}
                          </strong>{' '}
                          akan langsung ditampilkan di halaman konfirmasi setelah Anda
                          klik <strong>Buat Pesanan &amp; Bayar</strong>.
                        </span>
                      </div>
                    )}
                  </section>
                </ScrollReveal>
              </div>

              <div className={styles.summaryColumn}>
                <ScrollReveal staggerIndex={2}>
                  <OrderSummaryAside
                    items={items}
                    itemCount={itemCount}
                    subtotal={total}
                    selectedCourier={selectedCourier}
                    grandTotal={grandTotal}
                    submitting={submitting}
                    error={error}
                    onPlaceOrder={() => void handlePlaceOrder()}
                  />
                </ScrollReveal>
              </div>
            </div>
          )}
        </main>
      </div>
    </StorefrontShell>
  );
}
