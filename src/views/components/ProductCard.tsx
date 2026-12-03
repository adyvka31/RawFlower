'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ShoppingCart } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { formatCurrency } from '@/lib/format';
import { getOptimizedImageUrl } from '@/lib/storage';
import type { Product } from '@/models';
import styles from './ProductCard.module.css';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const router = useRouter();
  const { user } = useAuth();
  const { addProduct } = useCart();
  const [size, setSize] = useState<'Mini' | 'Regular'>('Mini');
  const [adding, setAdding] = useState(false);

  const unitPrice = size === 'Regular' ? product.price + 50000 : product.price;
  const imgSrc = getOptimizedImageUrl(product.images[0] || '/logo.webp', {
    width: 720,
  });

  const handleAddToCart = async () => {
    if (!user) {
      router.push('/auth/signin');
      return;
    }
    setAdding(true);
    await addProduct({
      productId: product.id,
      name: product.name,
      imageUrl: product.images[0],
      unitPrice,
      quantity: 1,
      selectedColorName: size,
    });
    setAdding(false);
  };

  return (
    <article className={styles.card}>
      <Link href={`/shop/${product.id}`} className={styles.imageLink}>
        <img
          src={imgSrc}
          alt={product.name}
          loading="lazy"
          decoding="async"
          className={styles.image}
        />
      </Link>

      <div className={styles.body}>
        <Link href={`/shop/${product.id}`} className={styles.title}>
          {product.name}
        </Link>
        <p className={styles.subtitle}>{product.description}</p>

        <div className={styles.sizeRow}>
          {(['Mini', 'Regular'] as const).map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setSize(opt)}
              className={`${styles.sizeBtn} ${size === opt ? styles.sizeBtnActive : ''}`}
            >
              {opt}
            </button>
          ))}
        </div>

        <button
          type="button"
          className={styles.cartBar}
          onClick={() => void handleAddToCart()}
          disabled={adding}
        >
          <span className={styles.cartBarLeft}>
            <ShoppingCart size={15} />
            <span>{adding ? 'Adding...' : 'Add to Cart'}</span>
          </span>
          <span className={styles.price}>{formatCurrency(unitPrice)}</span>
        </button>
      </div>
    </article>
  );
}
