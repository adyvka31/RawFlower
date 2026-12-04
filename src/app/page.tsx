import {
  buildBreadcrumbSchema,
  buildLandingItemListSchema,
  buildMetadata,
  buildOfferCatalogSchema,
} from '@/config/seo';
import { getStorefrontLandingData } from '@/services/storefrontCache';
import { JsonLd } from '@/views/components/JsonLd';
import { LandingView } from '@/views/landing/LandingView';

export const revalidate = 60;

export const metadata = buildMetadata({
  title: 'RawFlower — Toko Bunga Online, Buket Artisan & Custom Bouquet Jakarta',
  description:
    'Pesan buket bunga artisan segar, custom bouquet interaktif, hand bouquet wisuda & ulang tahun, serta pengiriman cepat hari yang sama di RawFlower Atelier Jakarta.',
  path: '/',
  keywords: [
    'toko bunga jakarta',
    'pesan buket bunga online',
    'custom bouquet interaktif',
    'buket bunga wisuda',
    'same day flower delivery jakarta',
  ],
});

export default async function HomePage() {
  const { categories, popularProducts, blogs, testimonials } =
    await getStorefrontLandingData();

  return (
    <>
      <JsonLd
        data={[
          buildBreadcrumbSchema([{ name: 'Home', path: '/' }]),
          buildLandingItemListSchema(popularProducts),
          buildOfferCatalogSchema(categories),
        ]}
      />
      <LandingView
        categories={categories}
        popularProducts={popularProducts}
        blogs={blogs}
        testimonials={testimonials}
      />
    </>
  );
}
