'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Check, Heart, ShoppingBag } from 'lucide-react';
import { ASSETS } from '@/config/assets';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { formatCurrency } from '@/lib/format';
import { getOptimizedImageUrl } from '@/lib/storage';
import type { Product } from '@/models';
import styles from './ProductCard.module.css';

interface ProductCardProps {
  product: Product;
  categoryName?: string;
}

export function ProductCard({ product, categoryName }: ProductCardProps) {
  const router = useRouter();
  const { user } = useAuth();
  const { addProduct } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const [size, setSize] = useState<'Mini' | 'Regular'>('Mini');
  const [adding, setAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const wishlisted = isWishlisted(product.id);
  const unitPrice = size === 'Regular' ? product.price + 50000 : product.price;
  const imgSrc = getOptimizedImageUrl(product.images[0] || '/logo.webp', {
    width: 720,
  });

  const handleToggleWishlist = () => {
    if (!user) {
      router.push('/auth/signin');
      return;
    }
    toggleWishlist(product.id);
  };

  const handleAddToCart = async () => {
    if (!user) {
      router.push('/auth/signin');
      return;
    }
    setAdding(true);
    const res = await addProduct({
      productId: product.id,
      name: product.name,
      imageUrl: product.images[0],
      unitPrice,
      quantity: 1,
      selectedColorName: size,
    });
    setAdding(false);
    if (res.success) {
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 1600);
    }
  };

  return (
    <article className={styles.card}>
      <Image
        src={ASSETS.textures.popularCardFrame.image}
        alt=""
        aria-hidden="true"
        sizes="(max-width: 960px) 46vw, 360px"
        className={styles.cardFrameBg}
      />

      <div className={styles.cardInner}>
        <div className={styles.imageWrap}>
          <Link href={`/shop/${product.id}`} className={styles.imageLink}>
            <img
              src={imgSrc}
              alt={product.name}
              loading="lazy"
              decoding="async"
              className={styles.image}
            />
          </Link>

          {product.isFeatured && (
            <span className={styles.featuredBadge}>Signature</span>
          )}

          <button
            type="button"
            className={`${styles.wishlistBtn} ${
              wishlisted ? styles.wishlistBtnActive : ''
            }`}
            aria-label={`Simpan ${product.name} ke wishlist`}
            aria-pressed={wishlisted}
            onClick={handleToggleWishlist}
          >
            <Heart size={15} fill={wishlisted ? 'currentColor' : 'none'} />
          </button>
        </div>

        <div className={styles.body}>
          <p className={styles.categoryTag}>{categoryName || 'Artisan Bouquet'}</p>

          <Link href={`/shop/${product.id}`} className={styles.title}>
            {product.name}
          </Link>

          <p className={styles.subtitle}>{product.description}</p>

          <div className={styles.sizeRow} role="group" aria-label="Bouquet size">
            {(['Mini', 'Regular'] as const).map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setSize(opt)}
                className={`${styles.sizeBtn} ${
                  size === opt ? styles.sizeBtnActive : ''
                }`}
              >
                {opt}
              </button>
            ))}
          </div>

          <div className={styles.footer}>
            <div>
              <span className={styles.priceLabel}>Harga</span>
              <span className={styles.price}>{formatCurrency(unitPrice)}</span>
            </div>

            <button
              type="button"
              className={styles.cartBtn}
              onClick={() => void handleAddToCart()}
              disabled={adding}
            >
              {justAdded ? <Check size={14} /> : <ShoppingBag size={14} />}
              <span>
                {adding ? 'Adding...' : justAdded ? 'Added' : 'Add to Cart'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
