import { buildMetadata } from '@/config/seo';
import { getStorefrontLandingData } from '@/services/storefrontCache';
import { LandingView } from '@/views/landing/LandingView';

export const revalidate = 60;

export const metadata = buildMetadata({
  title: 'RawFlower - Flower Bouqet',
  description:
    'Temukan rangkaian buket bunga artisan, layanan custom bouquet interaktif, paket wisuda & perayaan, serta inspirasi floral modern dari RawFlower.',
  path: '/',
});

export default async function HomePage() {
  const { categories, popularProducts, blogs, testimonials } =
    await getStorefrontLandingData();

  return (
    <LandingView
      categories={categories}
      popularProducts={popularProducts}
      blogs={blogs}
      testimonials={testimonials}
    />
  );
}
