'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flower2,
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Truck,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { ASSETS } from '@/config/assets';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { formatCurrency } from '@/lib/format';
import { getOptimizedImageUrl } from '@/lib/storage';
import type { CustomItem, PaperColor, Product } from '@/models';
import { ProductCard } from '@/views/components/ProductCard';
import { ScrollReveal } from '@/views/components/ScrollReveal';
import { StorefrontShell } from '@/views/components/StoreShell';
import styles from './ProductDetailView.module.css';

interface ProductDetailViewProps {
  product: Product;
  categoryName: string;
  colors: PaperColor[];
  additionals: CustomItem[];
  relatedProducts?: Product[];
  categoryNameById?: Record<string, string>;
}

type DetailTab = 'details' | 'care' | 'delivery';

const DETAIL_TABS: Array<{ id: DetailTab; label: string }> = [
  { id: 'details', label: 'Detail & Specs' },
  { id: 'care', label: 'Care Guide' },
  { id: 'delivery', label: 'Delivery Notes' },
];

const CARE_GUIDE_ITEMS = [
  {
    title: 'Potong Ujung Tangkai Secara Diagonal',
    desc: 'Gunakan gunting tajam untuk memotong 1–2 cm batang secara miring setiap dua hari agar serapan air tetap maksimal.',
  },
  {
    title: 'Air Bersih di Suhu Ruang',
    desc: 'Ganti air vas secara berkala dengan air bersih dan pastikan tidak ada daun yang terendam di bawah permukaan air.',
  },
  {
    title: 'Hindari Paparan Panas Langsung',
    desc: 'Letakkan buket di ruangan sejuk dengan cahaya tidak langsung agar kelopak bunga tetap segar dan tahan lebih lama.',
  },
];

const DELIVERY_GUIDE_ITEMS = [
  {
    title: 'Dirangkai Segar Sesuai Pesanan',
    desc: 'Setiap buket dirangkai langsung oleh florist kami pada hari pengiriman dengan wrapping paper dan pita pilihan Anda.',
  },
  {
    title: 'Proteksi Wrapping Atelier',
    desc: 'Dikemas menggunakan pelindung kelembapan khusus dan kantong bawa eksklusif agar bentuk buket aman selama perjalanan.',
  },
  {
    title: 'Kartu Ucapan Personal',
    desc: 'Sertakan pesan hangat di halaman checkout untuk dicetak rapi pada kartu ucapan Raw Flower tanpa biaya tambahan.',
  },
];

interface ProductGalleryProps {
  productName: string;
  images: string[];
  isFeatured?: boolean;
  activeImage: number;
  onSelectImage: (idx: number) => void;
}

function ProductGallery({
  productName,
  images,
  isFeatured,
  activeImage,
  onSelectImage,
}: ProductGalleryProps) {
  const [isZoomed, setIsZoomed] = useState(false);
  const safeImages = images.length > 0 ? images : ['/logo.webp'];
  const currentIndex = activeImage < safeImages.length ? activeImage : 0;
  const mainImg = getOptimizedImageUrl(safeImages[currentIndex], { width: 960 });

  const handleStepImage = (delta: -1 | 1) => {
    setIsZoomed(false);
    const nextIdx =
      (currentIndex + delta + safeImages.length) % safeImages.length;
    onSelectImage(nextIdx);
  };

  return (
    <div className={styles.galleryColumn}>
      <div className={styles.galleryCard}>
        <Image
          src={ASSETS.textures.popularCardFrame.image}
          alt=""
          aria-hidden="true"
          sizes="(max-width: 960px) 92vw, 520px"
          className={styles.galleryFrameBg}
        />

        <div className={styles.mainPhotoFrame}>
          <img
            src={mainImg}
            alt={`${productName} - tampilan ${currentIndex + 1}`}
            onClick={() => setIsZoomed((prev) => !prev)}
            className={`${styles.mainPhoto} ${
              isZoomed ? styles.mainPhotoZoomed : ''
            }`}
          />

          <div className={styles.galleryTopBadges}>
            <div className={styles.floatingBadgeGroup}>
              {isFeatured && (
                <span className={styles.signatureBadge}>Signature</span>
              )}
            </div>
            {safeImages.length > 1 && (
              <span className={styles.countBadge}>
                {currentIndex + 1} / {safeImages.length}
              </span>
            )}
          </div>

          {safeImages.length > 1 && (
            <>
              <button
                type="button"
                className={`${styles.galleryNavBtn} ${styles.galleryNavPrev}`}
                aria-label="Foto sebelumnya"
                onClick={() => handleStepImage(-1)}
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                className={`${styles.galleryNavBtn} ${styles.galleryNavNext}`}
                aria-label="Foto berikutnya"
                onClick={() => handleStepImage(1)}
              >
                <ChevronRight size={18} />
              </button>
            </>
          )}

          <button
            type="button"
            className={styles.zoomToggleBtn}
            aria-label={isZoomed ? 'Perkecil foto' : 'Perbesar foto'}
            aria-pressed={isZoomed}
            onClick={() => setIsZoomed((prev) => !prev)}
          >
            {isZoomed ? <ZoomOut size={16} /> : <ZoomIn size={16} />}
          </button>
        </div>
      </div>

      {safeImages.length > 1 && (
        <div className={styles.thumbGrid}>
          {safeImages.slice(0, 4).map((img, idx) => (
            <button
              key={`${img}-${idx}`}
              type="button"
              aria-label={`Lihat foto ${idx + 1}`}
              onClick={() => {
                setIsZoomed(false);
                onSelectImage(idx);
              }}
              className={`${styles.thumbBtn} ${
                idx === currentIndex ? styles.thumbBtnActive : ''
              }`}
            >
              <img
                src={getOptimizedImageUrl(img, { width: 320 })}
                alt={`${productName} view ${idx + 1}`}
                className={styles.thumbImg}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

interface ProductDetailTabsProps {
  product: Product;
  categoryName: string;
  colors: PaperColor[];
  additionals: CustomItem[];
}

function ProductDetailTabs({
  product,
  categoryName,
  colors,
  additionals,
}: ProductDetailTabsProps) {
  const [activeTab, setActiveTab] = useState<DetailTab>('details');

  return (
    <div className={styles.detailCard}>
      <div className={styles.tabBar} role="tablist" aria-label="Informasi produk">
        {DETAIL_TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`${styles.tabBtn} ${
                active ? styles.tabBtnActive : ''
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'details' && (
        <div>
          <h2 className={styles.descHeading}>Craftsmanship &amp; Story</h2>
          <p className={styles.descBody}>{product.description}</p>

          <dl className={styles.specTable}>
            <div className={styles.specRow}>
              <dt className={styles.specTerm}>Product Name</dt>
              <dd className={styles.specVal}>{product.name}</dd>
            </div>
            <div className={styles.specRow}>
              <dt className={styles.specTerm}>Collection Type</dt>
              <dd className={styles.specVal}>{categoryName}</dd>
            </div>
            <div className={styles.specRow}>
              <dt className={styles.specTerm}>Paper Wrapping</dt>
              <dd className={styles.specVal}>
                {colors.map((c) => c.name).join(', ') || 'Kraft, Blush, Ivory'}
              </dd>
            </div>
            <div className={styles.specRow}>
              <dt className={styles.specTerm}>Atelier Extras</dt>
              <dd className={styles.specVal}>
                {additionals.map((a) => a.name).join(', ') || 'Silk Ribbon, Greeting Card'}
              </dd>
            </div>
            <div className={styles.specRow}>
              <dt className={styles.specTerm}>Availability</dt>
              <dd className={styles.specVal}>
                {product.stock > 0
                  ? `Tersedia (${product.stock} rangkaian siap dirangkai)`
                  : 'Saat ini sedang habis'}
              </dd>
            </div>
          </dl>
        </div>
      )}

      {activeTab === 'care' && (
        <div>
          <h2 className={styles.descHeading}>Floral Care Ritual</h2>
          <div className={styles.guideList}>
            {CARE_GUIDE_ITEMS.map((item, idx) => (
              <div key={item.title} className={styles.guideItem}>
                <span className={styles.guideNumber}>{idx + 1}</span>
                <div>
                  <p className={styles.guideTitle}>{item.title}</p>
                  <p className={styles.guideDesc}>{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'delivery' && (
        <div>
          <h2 className={styles.descHeading}>Atelier Packaging &amp; Delivery</h2>
          <div className={styles.guideList}>
            {DELIVERY_GUIDE_ITEMS.map((item, idx) => (
              <div key={item.title} className={styles.guideItem}>
                <span className={styles.guideNumber}>{idx + 1}</span>
                <div>
                  <p className={styles.guideTitle}>{item.title}</p>
                  <p className={styles.guideDesc}>{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function ProductDetailView({
  product,
  categoryName,
  colors,
  additionals,
  relatedProducts = [],
  categoryNameById = {},
}: ProductDetailViewProps) {
  const router = useRouter();
  const { user } = useAuth();
  const { addProduct } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const [activeImage, setActiveImage] = useState(0);
  const [selectedColorId, setSelectedColorId] = useState(colors[0]?.id ?? '');
  const [selectedAddIds, setSelectedAddIds] = useState<string[]>(
    additionals[0] ? [additionals[0].id] : []
  );
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const selectedColor = colors.find((c) => c.id === selectedColorId);
  const selectedAdditionals = additionals.filter((item) =>
    selectedAddIds.includes(item.id)
  );
  const extraPrice = selectedAdditionals.reduce(
    (sum, item) => sum + item.price,
    0
  );
  const unitPrice = product.price + extraPrice;
  const totalPrice = unitPrice * quantity;
  const inStock = product.stock > 0;
  const maxQuantity = Math.max(1, product.stock);
  const wishlisted = isWishlisted(product.id);

  const toggleAdditional = (id: string) => {
    setSelectedAddIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleWishlist = () => {
    if (!user) {
      router.push('/auth/signin');
      return;
    }
    toggleWishlist(product.id);
  };

  const handleAddToCart = async () => {
    if (!inStock) return;
    if (!user) {
      router.push('/auth/signin');
      return;
    }

    setAdding(true);
    setFeedback(null);

    const res = await addProduct({
      productId: product.id,
      name: product.name,
      imageUrl: product.images[0],
      unitPrice,
      quantity,
      selectedColorId: selectedColor?.id,
      selectedColorName: selectedColor?.name,
      selectedAdditionalIds: selectedAdditionals.map((a) => a.id),
      selectedAdditionalNames: selectedAdditionals.map((a) => a.name),
    });

    setAdding(false);
    if (res.success) {
      setFeedback({
        type: 'success',
        text: `${quantity}x ${product.name} berhasil ditambahkan ke keranjang.`,
      });
    } else {
      setFeedback({
        type: 'error',
        text: res.error ?? 'Gagal menambahkan buket ke keranjang.',
      });
    }
  };

  return (
    <StorefrontShell>
      <main id="main-content" className={`container ${styles.pageWrap}`}>
        {/* Breadcrumb Bar */}
        <nav className={styles.breadcrumbBar} aria-label="Breadcrumb">
          <div className={styles.breadcrumbs}>
            <Link href="/" className={styles.crumbLink}>
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/shop" className={styles.crumbLink}>
              Shop
            </Link>
            <span aria-hidden="true">/</span>
            <span className={styles.crumbLink}>{categoryName}</span>
            <span aria-hidden="true">/</span>
            <span className={styles.crumbCurrent}>{product.name}</span>
          </div>

          <Link href="/shop" className={styles.backLink}>
            <ArrowLeft size={14} />
            <span>Kembali ke Koleksi</span>
          </Link>
        </nav>

        {/* Top Split Showcase */}
        <section className={styles.topGrid}>
          <ProductGallery
            productName={product.name}
            images={product.images}
            isFeatured={product.isFeatured}
            activeImage={activeImage}
            onSelectImage={setActiveImage}
          />

          <div className={styles.infoPanel}>
            <div className={styles.metaHeaderRow}>
              <span className={styles.categoryEyebrow}>{categoryName}</span>
              <span
                className={`${styles.stockBadge} ${
                  !inStock ? styles.stockBadgeOut : ''
                }`}
              >
                <span className={styles.stockDot} aria-hidden="true" />
                {inStock ? `Ready Stock (${product.stock})` : 'Stok Habis'}
              </span>
            </div>

            <h1 className={styles.productTitle}>{product.name}</h1>
            <p className={styles.leadSummary}>{product.description}</p>

            <div className={styles.priceBox}>
              <span className={styles.priceMain}>
                {formatCurrency(totalPrice)}
              </span>
              <span className={styles.priceBreakdown}>
                {extraPrice > 0
                  ? `${formatCurrency(product.price)} + ${formatCurrency(extraPrice)} tambahan`
                  : `Harga dasar ${formatCurrency(product.price)}`}
                {quantity > 1 ? ` × ${quantity}` : ''}
              </span>
            </div>

            {/* Paper Color Swatches */}
            {colors.length > 0 && (
              <div className={styles.optionGroup}>
                <div className={styles.optionHeader}>
                  <span className={styles.optionLabel}>Paper Color</span>
                  {selectedColor && (
                    <span className={styles.optionSelectedValue}>
                      {selectedColor.name}
                    </span>
                  )}
                </div>

                <div className={styles.colorSwatchRow} role="radiogroup" aria-label="Pilih warna kertas">
                  {colors.map((color) => {
                    const active = selectedColorId === color.id;
                    return (
                      <button
                        key={color.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        title={color.name}
                        aria-label={`Pilih warna kertas ${color.name}`}
                        onClick={() => setSelectedColorId(color.id)}
                        className={`${styles.colorSwatchBtn} ${
                          active ? styles.colorSwatchActive : ''
                        }`}
                      >
                        <span
                          className={styles.colorSwatchInner}
                          style={{ backgroundColor: color.hexCode }}
                        >
                          {color.imageUrl && (
                            <img
                              src={color.imageUrl}
                              alt={color.name}
                              className={styles.colorSwatchImg}
                            />
                          )}
                          {active && (
                            <span className={styles.colorCheckBadge} aria-hidden="true">
                              <Check size={10} />
                            </span>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Additional Options */}
            {additionals.length > 0 && (
              <div className={styles.optionGroup}>
                <div className={styles.optionHeader}>
                  <span className={styles.optionLabel}>Atelier Additionals</span>
                  <span className={styles.optionSelectedValue}>
                    {selectedAdditionals.length > 0
                      ? `${selectedAdditionals.length} dipilih`
                      : 'Opsional'}
                  </span>
                </div>

                <div className={styles.additionalGrid}>
                  {additionals.map((item) => {
                    const active = selectedAddIds.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleAdditional(item.id)}
                        className={`${styles.additionalChip} ${
                          active ? styles.additionalChipActive : ''
                        }`}
                      >
                        <span className={styles.additionalInfo}>
                          <span className={styles.additionalName}>{item.name}</span>
                          <span className={styles.additionalPrice}>
                            {item.price > 0
                              ? `+${formatCurrency(item.price)}`
                              : 'Termasuk'}
                          </span>
                        </span>
                        {active && <Check size={14} aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Purchase Row */}
            <div className={styles.purchaseSection}>
              <div className={styles.actionRow}>
                <div className={styles.qtyStepper} aria-label="Jumlah buket">
                  <button
                    type="button"
                    className={styles.qtyBtn}
                    aria-label="Kurangi jumlah"
                    disabled={!inStock || quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  >
                    <Minus size={14} />
                  </button>
                  <span className={styles.qtyValue}>{quantity}</span>
                  <button
                    type="button"
                    className={styles.qtyBtn}
                    aria-label="Tambah jumlah"
                    disabled={!inStock || quantity >= maxQuantity}
                    onClick={() =>
                      setQuantity((q) => Math.min(maxQuantity, q + 1))
                    }
                  >
                    <Plus size={14} />
                  </button>
                </div>

                <button
                  type="button"
                  className={styles.addToCartBtn}
                  onClick={() => void handleAddToCart()}
                  disabled={adding || !inStock}
                >
                  <ShoppingBag size={15} />
                  <span>
                    {!inStock
                      ? 'Stok Habis'
                      : adding
                        ? 'Menambahkan...'
                        : `Add to Cart — ${formatCurrency(totalPrice)}`}
                  </span>
                </button>

                <button
                  type="button"
                  className={`${styles.wishBtn} ${
                    wishlisted ? styles.wishBtnActive : ''
                  }`}
                  aria-label="Toggle wishlist"
                  aria-pressed={wishlisted}
                  onClick={handleToggleWishlist}
                >
                  <Heart
                    size={18}
                    fill={wishlisted ? 'currentColor' : 'none'}
                  />
                </button>
              </div>

              {feedback && (
                <div
                  className={`${styles.feedbackBanner} ${
                    feedback.type === 'error' ? styles.feedbackBannerError : ''
                  }`}
                  role="status"
                >
                  <span className={styles.feedbackText}>
                    {feedback.type === 'success' ? (
                      <CheckCircle2 size={15} />
                    ) : (
                      <AlertCircle size={15} />
                    )}
                    <span>{feedback.text}</span>
                  </span>
                  {feedback.type === 'success' && (
                    <Link href="/cart" className={styles.feedbackLink}>
                      Lihat Keranjang
                    </Link>
                  )}
                </div>
              )}
            </div>

            {/* Atelier Highlights */}
            <div className={styles.highlightsStrip}>
              <div className={styles.highlightItem}>
                <Flower2 size={15} className={styles.highlightIcon} />
                <span>Bunga segar pilihan harian</span>
              </div>
              <div className={styles.highlightItem}>
                <Sparkles size={15} className={styles.highlightIcon} />
                <span>Gratis kartu ucapan cetak</span>
              </div>
              <div className={styles.highlightItem}>
                <Truck size={15} className={styles.highlightIcon} />
                <span>Siap kirim di hari yang sama</span>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom Editorial Tabs + Atelier Promo */}
        <ScrollReveal className={styles.bottomReveal}>
          <section className={styles.bottomGrid}>
            <ProductDetailTabs
              product={product}
              categoryName={categoryName}
              colors={colors}
              additionals={additionals}
            />

            <aside className={styles.promoCard}>
              <Image
                src={ASSETS.textures.parchmentBg.image}
                alt={ASSETS.textures.parchmentBg.alt}
                sizes="(max-width: 960px) 92vw, 420px"
                className={styles.promoBg}
              />
              <div className={styles.promoContent}>
                <div>
                  <p className={styles.promoEyebrow}>Bespoke Studio</p>
                  <h2 className={styles.promoText}>
                    Craft Your Own Custom Signature Bouquet
                  </h2>
                  <p className={styles.promoCopy}>
                    Ingin memadukan kelopak, warna pembungkus, dan pita secara
                    bebas? Rancang buket personal Anda di Studio Custom Raw
                    Flower.
                  </p>
                </div>

                <div className={styles.promoFooter}>
                  <Image
                    src={ASSETS.brand.logo.image}
                    alt={ASSETS.brand.logo.alt}
                    width={54}
                    height={54}
                  />
                  <Link href="/custom-bouquet" className={styles.promoBtn}>
                    <span>Open Studio</span>
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </aside>
          </section>
        </ScrollReveal>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <ScrollReveal className={styles.relatedReveal}>
            <section className={styles.relatedSection}>
              <div className={styles.relatedHeader}>
                <div>
                  <p className={styles.relatedEyebrow}>Curated Pairings</p>
                  <h2 className={styles.relatedHeading}>
                    You May Also{' '}
                    <span className={styles.relatedHeadingItalic}>Love</span>
                  </h2>
                </div>
                <Link href="/shop" className={styles.viewAllBtn}>
                  <span>Lihat Semua Koleksi</span>
                  <ArrowRight size={14} />
                </Link>
              </div>

              <div className={styles.relatedGrid}>
                {relatedProducts.map((item) => (
                  <ProductCard
                    key={item.id}
                    product={item}
                    categoryName={categoryNameById[item.categoryId]}
                  />
                ))}
              </div>
            </section>
          </ScrollReveal>
        )}
      </main>
    </StorefrontShell>
  );
}
