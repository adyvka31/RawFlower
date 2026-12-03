import { buildBreadcrumbSchema, buildMetadata } from '@/config/seo';
import { JsonLd } from '@/views/components/JsonLd';
import { RoutePlaceholder } from '@/views/components/RoutePlaceholder';

export const metadata = buildMetadata({
  title: 'Shop Buket Bunga & Kado Floral',
  description:
    'Jelajahi katalog buket bunga segar, paket hadiah spesial, pilihan warna wrapping paper, dan tambahan personalisasi dari Raw Flower.',
  path: '/shop',
  keywords: ['katalog buket bunga', 'beli bunga online', 'hand bouquet'],
});

export default function ShopPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Shop', path: '/shop' },
        ])}
      />
      <RoutePlaceholder
        title="Shop Page"
        route="/shop"
        flowchart="Storefront (Flowchart 1)"
        description="Product catalog with promotional slider, search, category filter, and custom bouquet entry."
        sections={[
          'Hero Slider (SliderController.listActiveSliders)',
          'Search & Category Filter (CategoryController.listCategories)',
          'Custom Bouquet CTA (Registered User -> /custom-bouquet)',
          'Product Menu Grid (ProductController.listProducts)',
          'Add to Cart (Registered User -> CartController)',
        ]}
      />
    </>
  );
}
