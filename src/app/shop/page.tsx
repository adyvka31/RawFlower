import { Suspense } from 'react';
import { buildBreadcrumbSchema, buildMetadata } from '@/config/seo';
import { getStorefrontShopData } from '@/services/storefrontCache';
import { JsonLd } from '@/views/components/JsonLd';
import { ShopView } from '@/views/shop/ShopView';

export const revalidate = 60;

export const metadata = buildMetadata({
  title: 'Shop Buket Bunga & Kado Floral',
  description:
    'Jelajahi katalog buket bunga segar, paket hadiah spesial, pilihan warna wrapping paper, dan tambahan personalisasi dari Raw Flower.',
  path: '/shop',
  keywords: ['katalog buket bunga', 'beli bunga online', 'hand bouquet'],
});

export default async function ShopPage() {
  const { products, categories, sliders } = await getStorefrontShopData();

  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Shop', path: '/shop' },
        ])}
      />
      <Suspense fallback={null}>
        <ShopView
          products={products}
          categories={categories}
          sliders={sliders}
        />
      </Suspense>
    </>
  );
}
