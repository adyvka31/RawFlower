import { buildMetadata } from '@/config/seo';
import { RoutePlaceholder } from '@/views/components/RoutePlaceholder';

export const metadata = buildMetadata({
  title: 'Raw Flower — Florist Company Profile & Artisan Bouquet Store',
  description:
    'Temukan rangkaian buket bunga artisan, layanan custom bouquet interaktif, paket wisuda & perayaan, serta inspirasi floral modern dari Raw Flower.',
  path: '/',
});

export default function HomePage() {
  return (
    <RoutePlaceholder
      title="Landing Page"
      route="/"
      flowchart="Storefront (Flowchart 1)"
      description="Company profile & storefront entry point for Raw Flower."
      sections={[
        'Navbar (Home, Blog, Shop, Login, Sign Up)',
        'Home Hero Section',
        'About Us Section',
        'Explore Package Section',
        'Popular Category (links to filtered Shop)',
        'Blog Preview (links to Blog / Detail Blog)',
        'Testimoni Section',
        'Contact Section',
        'Footer (Home, About, Shop, Blog)',
      ]}
    />
  );
}
