import { isFirebaseConfigured } from '@/config/firebase';
import { buildBreadcrumbSchema, buildMetadata } from '@/config/seo';
import {
  CategoryController,
  ProductController,
  SliderController,
} from '@/controllers';
import {
  FALLBACK_CATEGORIES,
  FALLBACK_PRODUCTS,
  FALLBACK_SLIDERS,
} from '@/data/fallback';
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

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; search?: string; view?: string }>;
}) {
  const { category = '', search = '', view = '' } = await searchParams;

  let products = FALLBACK_PRODUCTS;
  let categories = FALLBACK_CATEGORIES;
  let sliders = FALLBACK_SLIDERS;

  if (isFirebaseConfigured) {
    try {
      const [prodRes, catRes, slideRes] = await Promise.all([
        ProductController.listProducts(),
        CategoryController.listCategories(),
        SliderController.listActiveSliders(),
      ]);
      if (prodRes.success && prodRes.data?.length) products = prodRes.data;
      if (catRes.success && catRes.data?.length) categories = catRes.data;
      if (slideRes.success && slideRes.data?.length) sliders = slideRes.data;
    } catch {
      // Fallback to showcase catalog
    }
  }

  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Shop', path: '/shop' },
        ])}
      />
      <ShopView
        products={products}
        categories={categories}
        sliders={sliders}
        initialCategory={category}
        initialSearch={search}
        initialView={view}
      />
    </>
  );
}
