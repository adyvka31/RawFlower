'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  Copy,
  CreditCard,
  Flower2,
  ImagePlus,
  Lock,
  QrCode,
  ShieldCheck,
  Sparkles,
  Trash2,
  UploadCloud,
  Wallet,
} from 'lucide-react';
import { ASSETS } from '@/config/assets';
import { useAuth } from '@/context/AuthContext';
import { formatCurrency } from '@/lib/format';
import type { Order } from '@/models';
import { ScrollReveal } from '@/views/components/ScrollReveal';
import { StorefrontShell } from '@/views/components/StoreShell';
import styles from './OrderViews.module.css';

const VIRTUAL_ACCOUNT_NUMBER = '8801 2345 6789 012';
const EWALLET_NUMBER = '0812-3456-7890';
const MAX_PROOF_BYTES = 4 * 1024 * 1024;

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function PaymentView({ orderId }: { orderId: string }) {
  const router = useRouter();
  const { user, loading: authLoading, isAdmin } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [proofFile, setProofFile] = useState<File | undefined>();
  const [dragOver, setDragOver] = useState(false);
  const [copiedKey, setCopiedKey] = useState<'id' | 'account' | 'amount' | null>(
    null
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      return;
    }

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

  const previewUrl = useMemo(() => {
    if (!proofFile) return null;
    return URL.createObjectURL(proofFile);
  }, [proofFile]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const totalAmount = order?.totalAmount ?? 90000;
  const subtotal = order?.subtotal ?? totalAmount;
  const shippingCost = order?.shippingCost ?? 0;
  const paymentType = order?.paymentMethod.type ?? 'bank_transfer';
  const paymentProvider = order?.paymentMethod.provider ?? 'Bank BCA';
  const itemCount =
    order?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 1;

  const handleCopy = async (
    key: 'id' | 'account' | 'amount',
    value: string
  ) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // Clipboard may be unavailable in non-HTTPS contexts
    }
  };

  const acceptProofFile = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Bukti pembayaran harus berupa file gambar (JPG, PNG, WebP).');
      return;
    }
    if (file.size > MAX_PROOF_BYTES) {
      setError('Ukuran gambar maksimal 4 MB.');
      return;
    }
    setError('');
    setProofFile(file);
  };

  const handleFileInput = (e: ChangeEvent<HTMLInputElement>) => {
    acceptProofFile(e.target.files?.[0]);
  };

  const handleDropFile = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    acceptProofFile(e.dataTransfer.files?.[0]);
  };

  const handleConfirm = async () => {
    if (!user) {
      router.push('/auth/signin');
      return;
    }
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

  const PaymentIcon =
    paymentType === 'qris'
      ? QrCode
      : paymentType === 'ewallet'
        ? Wallet
        : Building2;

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

        <main id="main-content" className={`container ${styles.orderContainer}`}>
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
                <Link href="/checkout" className={styles.crumbLink}>
                  Checkout
                </Link>
                <span aria-hidden="true">/</span>
                <span className={styles.crumbCurrent}>Payment</span>
              </div>

              <Link href="/shop" className={styles.backLink}>
                <ArrowLeft size={14} />
                <span>Kembali ke Shop</span>
              </Link>
            </nav>
          </ScrollReveal>

          <ScrollReveal staggerIndex={1}>
            <header className={styles.headerBlock}>
              <div>
                <p className={styles.eyebrow}>RawFlower Atelier Payment</p>
                <h1 className={styles.pageTitle}>
                  Pembayaran{' '}
                  <span className={styles.pageTitleItalic}>Pesanan</span>
                </h1>
              </div>

              <ol className={styles.stepStrip} aria-label="Tahapan pembayaran">
                <li className={styles.stepPill}>1. Pengiriman</li>
                <li className={`${styles.stepPill} ${styles.stepPillActive}`}>
                  2. Pembayaran
                </li>
                <li className={styles.stepPill}>3. Konfirmasi</li>
              </ol>
            </header>
          </ScrollReveal>

          {authLoading || (Boolean(user) && loading) ? (
            <ScrollReveal staggerIndex={1}>
              <div className={styles.loadingCard}>
                <div className={styles.loadingPulse} aria-hidden="true" />
                <p className={styles.loadingText}>
                  Menyiapkan rincian tagihan RawFlower Anda...
                </p>
              </div>
            </ScrollReveal>
          ) : !user ? (
            <ScrollReveal staggerIndex={1}>
              <div className={styles.stateCard}>
                <div className={styles.stateIconWrap} aria-hidden="true">
                  <Lock size={24} />
                </div>
                <h2 className={styles.stateHeading}>
                  Masuk untuk Melakukan Pembayaran
                </h2>
                <p className={styles.stateCopy}>
                  Halaman pembayaran dan pemesanan hanya tersedia untuk pengguna
                  yang sudah masuk ke akun RawFlower.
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
                  <Link
                    href="/shop"
                    data-pos-btn
                    className={styles.secondaryActionLink}
                  >
                    <span>Kembali ke Shop</span>
                  </Link>
                </div>
              </div>
            </ScrollReveal>
          ) : order && order.userId !== user.uid && !isAdmin ? (
            <ScrollReveal staggerIndex={1}>
              <div className={styles.stateCard}>
                <div className={styles.stateIconWrap} aria-hidden="true">
                  <Lock size={24} />
                </div>
                <h2 className={styles.stateHeading}>Akses Pesanan Dibatasi</h2>
                <p className={styles.stateCopy}>
                  Tagihan pembayaran ini milik akun lain. Silakan lihat daftar
                  pesanan pada akun Anda sendiri.
                </p>
                <div className={styles.stateActions}>
                  <Link
                    href="/orders"
                    data-pos-btn
                    className={styles.primaryActionLink}
                  >
                    <span>Riwayat Pesanan Saya</span>
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </ScrollReveal>
          ) : (
            <div className={styles.paymentGrid}>
              <div className={styles.leftColumn}>
                {/* Card 1: Payment Instructions */}
                <ScrollReveal staggerIndex={1}>
                  <section
                    className={`${styles.atelierCard} ${styles.envelopeCard}`}
                  >
                    <div className={styles.envelopeStripe} aria-hidden="true" />

                    <div className={styles.cardHeaderRow}>
                      <div className={styles.cardTitleGroup}>
                        <span className={styles.stepIconBadge} aria-hidden="true">
                          <PaymentIcon size={16} />
                        </span>
                        <div>
                          <p className={styles.cardStepEyebrow}>
                            Instruksi Pembayaran
                          </p>
                          <h2 className={styles.cardTitle}>{paymentProvider}</h2>
                        </div>
                      </div>

                      <button
                        type="button"
                        className={styles.copyChipBtn}
                        onClick={() => void handleCopy('id', orderId)}
                      >
                        {copiedKey === 'id' ? (
                          <Check size={12} />
                        ) : (
                          <Copy size={12} />
                        )}
                        <span>
                          {copiedKey === 'id' ? 'ID Disalin' : `ID: ${orderId}`}
                        </span>
                      </button>
                    </div>

                    <div className={styles.amountHighlightBox}>
                      <div>
                        <p className={styles.amountCaption}>
                          Total Tagihan Pembayaran
                        </p>
                        <p className={styles.amountBig}>
                          {formatCurrency(totalAmount)}
                        </p>
                      </div>
                      <button
                        type="button"
                        className={styles.copySolidBtn}
                        onClick={() =>
                          void handleCopy('amount', String(totalAmount))
                        }
                      >
                        {copiedKey === 'amount' ? (
                          <Check size={13} />
                        ) : (
                          <Copy size={13} />
                        )}
                        <span>
                          {copiedKey === 'amount'
                            ? 'Nominal Disalin'
                            : 'Salin Nominal'}
                        </span>
                      </button>
                    </div>

                    {paymentType === 'qris' ? (
                      <div className={styles.qrisPanel}>
                        <div className={styles.qrisBadgeBox} aria-hidden="true">
                          <QrCode size={72} strokeWidth={1.5} />
                        </div>
                        <div className={styles.qrisInfo}>
                          <p className={styles.instructionTitle}>
                            Scan QRIS RawFlower Atelier
                          </p>
                          <p className={styles.instructionSub}>
                            Buka aplikasi m-banking atau e-wallet (GoPay, OVO,
                            DANA, ShopeePay, BCA Mobile), pilih menu{' '}
                            <strong>Scan QRIS</strong>, lalu pastikan nominal
                            sesuai tagihan di atas.
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className={styles.accountBox}>
                        <div className={styles.accountRow}>
                          <div>
                            <p className={styles.accountLabel}>
                              {paymentType === 'ewallet'
                                ? `Nomor ${paymentProvider} Tujuan`
                                : `Nomor Virtual Account / Rekening (${paymentProvider})`}
                            </p>
                            <p className={styles.accountNumber}>
                              {paymentType === 'ewallet'
                                ? EWALLET_NUMBER
                                : VIRTUAL_ACCOUNT_NUMBER}
                            </p>
                            <p className={styles.accountHolder}>
                              a.n. <strong>RawFlower Atelier Indonesia</strong>
                            </p>
                          </div>

                          <button
                            type="button"
                            className={styles.copyOutlineBtn}
                            onClick={() =>
                              void handleCopy(
                                'account',
                                paymentType === 'ewallet'
                                  ? EWALLET_NUMBER
                                  : VIRTUAL_ACCOUNT_NUMBER.replace(/\s+/g, '')
                              )
                            }
                          >
                            {copiedKey === 'account' ? (
                              <Check size={13} />
                            ) : (
                              <Copy size={13} />
                            )}
                            <span>
                              {copiedKey === 'account' ? 'Disalin!' : 'Salin No.'}
                            </span>
                          </button>
                        </div>
                      </div>
                    )}

                    <ol className={styles.instructionSteps}>
                      <li>
                        Salin nominal pembayaran dan nomor tujuan di atas agar
                        sesuai hingga digit terakhir.
                      </li>
                      <li>
                        Selesaikan transfer melalui mobile banking, ATM, atau
                        aplikasi dompet digital pilihan Anda.
                      </li>
                      <li>
                        Unggah bukti transfer (opsional) lalu klik{' '}
                        <strong>Konfirmasi Pembayaran</strong> untuk memproses
                        rangkaian bunga Anda.
                      </li>
                    </ol>
                  </section>
                </ScrollReveal>

                {/* Card 2: Proof Upload */}
                <ScrollReveal staggerIndex={2}>
                  <section className={styles.atelierCard}>
                    <div className={styles.cardHeaderRow}>
                      <div className={styles.cardTitleGroup}>
                        <span className={styles.stepIconBadge} aria-hidden="true">
                          <UploadCloud size={16} />
                        </span>
                        <div>
                          <p className={styles.cardStepEyebrow}>
                            Verifikasi Cepat
                          </p>
                          <h2 className={styles.cardTitle}>
                            Upload Bukti Pembayaran
                          </h2>
                        </div>
                      </div>
                      <span className={styles.optionalPill}>Opsional</span>
                    </div>

                    <input
                      ref={fileInputRef}
                      id="proof-upload"
                      type="file"
                      accept="image/*"
                      onChange={handleFileInput}
                      className="sr-only"
                    />

                    {!proofFile || !previewUrl ? (
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => fileInputRef.current?.click()}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            fileInputRef.current?.click();
                          }
                        }}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setDragOver(true);
                        }}
                        onDragLeave={() => setDragOver(false)}
                        onDrop={handleDropFile}
                        className={`${styles.uploadDropzone} ${
                          dragOver ? styles.uploadDropzoneActive : ''
                        }`}
                      >
                        <span className={styles.uploadIconCircle}>
                          <ImagePlus size={22} />
                        </span>
                        <p className={styles.uploadTitle}>
                          Klik atau seret foto struk / screenshot transfer ke sini
                        </p>
                        <p className={styles.uploadHint}>
                          Format JPG, PNG, atau WebP · Ukuran maksimal 4 MB
                        </p>
                      </div>
                    ) : (
                      <div className={styles.proofPreviewCard}>
                        <img
                          src={previewUrl}
                          alt="Pratinjau bukti pembayaran"
                          className={styles.proofThumb}
                        />
                        <div className={styles.proofMeta}>
                          <p className={styles.proofFileName}>{proofFile.name}</p>
                          <p className={styles.proofFileSize}>
                            {formatFileSize(proofFile.size)} · Siap dikirim
                          </p>
                          <div className={styles.proofActions}>
                            <button
                              type="button"
                              className={styles.copyOutlineBtn}
                              onClick={() => fileInputRef.current?.click()}
                            >
                              Ganti Gambar
                            </button>
                            <button
                              type="button"
                              className={styles.removeProofBtn}
                              onClick={() => {
                                setProofFile(undefined);
                                if (fileInputRef.current) {
                                  fileInputRef.current.value = '';
                                }
                              }}
                            >
                              <Trash2 size={12} />
                              <span>Hapus</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </section>
                </ScrollReveal>
              </div>

              {/* Sticky Right Summary */}
              <div className={styles.summaryColumn}>
                <ScrollReveal staggerIndex={2}>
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
                        <h2 className={styles.summaryTitle}>Ringkasan Tagihan</h2>
                        <span className={styles.countPill}>
                          {itemCount} Buket
                        </span>
                      </div>

                      {order?.items && order.items.length > 0 && (
                        <div className={styles.itemPreviewList}>
                          {order.items.map((item) => (
                            <div key={item.id} className={styles.previewItemRow}>
                              <img
                                src={item.imageUrl || '/logo.webp'}
                                alt={item.name}
                                className={styles.previewThumb}
                              />
                              <div className={styles.previewMeta}>
                                <p className={styles.previewName}>{item.name}</p>
                                <p className={styles.previewSub}>
                                  {item.quantity}×{' '}
                                  {formatCurrency(item.unitPrice)}
                                </p>
                              </div>
                              <span className={styles.previewLineTotal}>
                                {formatCurrency(item.unitPrice * item.quantity)}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}

                      {order?.address && (
                        <div className={styles.miniAddressBox}>
                          <p className={styles.miniAddressTitle}>
                            Dikirim ke {order.address.recipientName}
                          </p>
                          <p className={styles.miniAddressSub}>
                            {order.address.street}, {order.address.city}{' '}
                            {order.address.postalCode}
                          </p>
                        </div>
                      )}

                      <div className={styles.summaryLines}>
                        <div className={styles.summaryRow}>
                          <span>Subtotal Produk</span>
                          <span>{formatCurrency(subtotal)}</span>
                        </div>
                        <div className={styles.summaryRow}>
                          <span>
                            Pengiriman ({order?.shipping.courier ?? 'Express'})
                          </span>
                          <span>{formatCurrency(shippingCost)}</span>
                        </div>
                        <div className={styles.summaryRow}>
                          <span>Metode</span>
                          <span>{paymentProvider}</span>
                        </div>
                      </div>

                      <div className={styles.summaryDivider} aria-hidden="true" />

                      <div className={styles.grandRow}>
                        <span className={styles.grandLabel}>Total Tagihan</span>
                        <span className={styles.grandValue}>
                          {formatCurrency(totalAmount)}
                        </span>
                      </div>

                      {error && (
                        <div className={styles.errorBanner} role="alert">
                          <AlertCircle size={15} />
                          <span>{error}</span>
                        </div>
                      )}

                      <button
                        type="button"
                        className={styles.primaryActionBtn}
                        disabled={submitting}
                        onClick={() => void handleConfirm()}
                      >
                        <CreditCard size={15} />
                        <span>
                          {submitting
                            ? 'Memverifikasi Pembayaran...'
                            : 'Konfirmasi Pembayaran'}
                        </span>
                        <ArrowRight size={14} />
                      </button>

                      <div className={styles.trustStrip}>
                        <div className={styles.trustItem}>
                          <Flower2 size={14} className={styles.trustIcon} />
                          <span>Florist langsung merangkai setelah konfirmasi</span>
                        </div>
                        <div className={styles.trustItem}>
                          <Sparkles size={14} className={styles.trustIcon} />
                          <span>Status pesanan dapat dipantau real-time</span>
                        </div>
                        <div className={styles.trustItem}>
                          <ShieldCheck size={14} className={styles.trustIcon} />
                          <span>Pembayaran aman &amp; terverifikasi</span>
                        </div>
                      </div>
                    </div>
                  </aside>
                </ScrollReveal>
              </div>
            </div>
          )}
        </main>
      </div>
    </StorefrontShell>
  );
}
