'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Heart } from 'lucide-react';
import { ASSETS } from '@/config/assets';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { formatCurrency } from '@/lib/format';
import { getOptimizedImageUrl } from '@/lib/storage';
import type { CustomItem, PaperColor, Product } from '@/models';
import { StorefrontShell } from '@/views/components/StoreShell';
import styles from './ProductDetailView.module.css';

interface ProductDetailViewProps {
  product: Product;
  categoryName: string;
  colors: PaperColor[];
  additionals: CustomItem[];
}

export function ProductDetailView({
  product,
  categoryName,
  colors,
  additionals,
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
  const [adding, setAdding] = useState(false);
  const [feedback, setFeedback] = useState('');

  const selectedAdditionals = additionals.filter((item) =>
    selectedAddIds.includes(item.id)
  );
  const extraPrice = selectedAdditionals.reduce((sum, item) => sum + item.price, 0);
  const unitPrice = product.price + extraPrice;

  const toggleAdditional = (id: string) => {
    setSelectedAddIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAddToCart = async () => {
    if (!user) {
      router.push('/auth/signin');
      return;
    }

    setAdding(true);
    setFeedback('');
    const color = colors.find((c) => c.id === selectedColorId);

    const res = await addProduct({
      productId: product.id,
      name: product.name,
      imageUrl: product.images[0],
      unitPrice,
      quantity: 1,
      selectedColorId: color?.id,
      selectedColorName: color?.name,
      selectedAdditionalIds: selectedAdditionals.map((a) => a.id),
      selectedAdditionalNames: selectedAdditionals.map((a) => a.name),
    });

    setAdding(false);
    if (res.success) {
      setFeedback('Buket berhasil ditambahkan ke keranjang!');
    } else if (res.error) {
      setFeedback(res.error);
    }
  };

  const mainImg = getOptimizedImageUrl(
    product.images[activeImage] ?? product.images[0] ?? '/logo.webp',
    { width: 900 }
  );

  return (
    <StorefrontShell>
      <main className={`container ${styles.pageWrap}`}>
        <div className={styles.topGrid}>
          {/* Left Gallery */}
          <div>
            <div className={styles.mainPhotoFrame}>
              <img src={mainImg} alt={product.name} className={styles.mainPhoto} />
            </div>

            {product.images.length > 1 && (
              <div className={styles.thumbGrid}>
                {product.images.slice(0, 4).map((img, idx) => (
                  <button
                    key={`${img}-${idx}`}
                    type="button"
                    onClick={() => setActiveImage(idx)}
                    className={`${styles.thumbBtn} ${
                      idx === activeImage ? styles.thumbBtnActive : ''
                    }`}
                  >
                    <img
                      src={getOptimizedImageUrl(img, { width: 320 })}
                      alt={`${product.name} view ${idx + 1}`}
                      className={styles.thumbImg}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Product Options */}
          <div>
            <div className={styles.tagRow}>
              {product.isFeatured && <span className={styles.tagBadge}>Popular</span>}
              <span className={styles.tagBadge}>{categoryName}</span>
            </div>

            <h1 className={styles.productTitle}>{product.name}</h1>
            <p className={styles.priceUnderlined}>{formatCurrency(unitPrice)}</p>

            {/* Paper Color Swatches */}
            {colors.length > 0 && (
              <div className={styles.optionGroup}>
                <span className={styles.optionLabel}>Paper color</span>
                <div className={styles.colorSwatchRow}>
                  {colors.map((color) => (
                    <button
                      key={color.id}
                      type="button"
                      title={color.name}
                      aria-label={`Select paper color ${color.name}`}
                      onClick={() => setSelectedColorId(color.id)}
                      className={`${styles.colorSwatchBtn} ${
                        selectedColorId === color.id ? styles.colorSwatchActive : ''
                      }`}
                      style={{ backgroundColor: color.hexCode }}
                    >
                      {color.imageUrl && (
                        <img
                          src={color.imageUrl}
                          alt={color.name}
                          className={styles.colorSwatchImg}
                        />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Additional Options */}
            {additionals.length > 0 && (
              <div className={styles.optionGroup}>
                <span className={styles.optionLabel}>Additional</span>
                <div className={styles.additionalRow}>
                  {additionals.map((item) => {
                    const active = selectedAddIds.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleAdditional(item.id)}
                        className={`${styles.additionalChip} ${
                          active ? styles.additionalChipActive : ''
                        }`}
                      >
                        {item.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className={styles.cartActionRow}>
              <button
                type="button"
                className={styles.addToCartBtn}
                onClick={() => void handleAddToCart()}
                disabled={adding}
              >
                {adding ? 'Adding...' : 'Add to cart'}
              </button>
              <button
                type="button"
                className={styles.wishBtn}
                aria-label="Toggle wishlist"
                onClick={() => toggleWishlist(product.id)}
              >
                <Heart
                  size={20}
                  fill={isWishlisted(product.id) ? '#4e2a1e' : 'none'}
                />
              </button>
            </div>

            {feedback && <p className={styles.feedbackNote}>{feedback}</p>}
          </div>
        </div>

        {/* Bottom Description + Promo Card */}
        <section className={styles.bottomGrid}>
          <div>
            <span className={styles.detailTab}>Detail</span>
            <h2 className={styles.descHeading}>Description</h2>
            <p className={styles.descBody}>{product.description}</p>

            <div className={styles.specList}>
              <p>
                <strong>Product Name :</strong> {product.name}
              </p>
              <p>
                <strong>Type :</strong> {categoryName}
              </p>
              <p>
                <strong>Paper Color :</strong>{' '}
                {colors.map((c) => c.name).join(', ') || 'Kraft, Pink, White'}
              </p>
              <p>
                <strong>Additional :</strong>{' '}
                {additionals.map((a) => a.name).join(', ') || 'Ribbon, Thanks card'}
              </p>
              <p>
                <strong>Notes :</strong> Dirangkai segar sesuai pesanan harian Raw Flower
              </p>
            </div>
          </div>

          <aside className={styles.promoCard}>
            <Image
              src={ASSETS.textures.parchmentBg.image}
              alt={ASSETS.textures.parchmentBg.alt}
              className={styles.promoBg}
            />
            <div className={styles.promoContent}>
              <p className={styles.promoText}>
                Celebrate Special Moments with 20% Off All Bouquets!
              </p>
              <Image
                src={ASSETS.brand.logo.image}
                alt={ASSETS.brand.logo.alt}
                width={64}
                height={64}
              />
            </div>
          </aside>
        </section>
      </main>
    </StorefrontShell>
  );
}
