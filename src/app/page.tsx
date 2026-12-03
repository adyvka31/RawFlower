import { isFirebaseConfigured } from '@/config/firebase';
import { buildMetadata } from '@/config/seo';
import {
  BlogController,
  CategoryController,
  ProductController,
} from '@/controllers';
import {
  FALLBACK_BLOGS,
  FALLBACK_CATEGORIES,
  FALLBACK_PRODUCTS,
} from '@/data/fallback';
import { LandingView } from '@/views/landing/LandingView';

export const revalidate = 60;

export const metadata = buildMetadata({
  title: 'Raw Flower - Florist Company Profile & Artisan Bouquet Store',
  description:
    'Temukan rangkaian buket bunga artisan, layanan custom bouquet interaktif, paket wisuda & perayaan, serta inspirasi floral modern dari Raw Flower.',
  path: '/',
});

export default async function HomePage() {
  let categories = FALLBACK_CATEGORIES;
  let popularProducts = FALLBACK_PRODUCTS.slice(0, 3);
  let blogs = FALLBACK_BLOGS;

  if (isFirebaseConfigured) {
    try {
      const [catRes, prodRes, blogRes] = await Promise.all([
        CategoryController.listCategories(),
        ProductController.listProducts(),
        BlogController.listBlogs(true),
      ]);

      if (catRes.success && catRes.data?.length) {
        categories = catRes.data;
      }
      if (prodRes.success && prodRes.data?.length) {
        const featured = prodRes.data.filter((p) => p.isFeatured);
        popularProducts = (featured.length ? featured : prodRes.data).slice(0, 3);
      }
      if (blogRes.success && blogRes.data?.length) {
        blogs = blogRes.data;
      }
    } catch {
      // Fallback safely to curated storefront data
    }
  }

  return (
    <LandingView
      categories={categories}
      popularProducts={popularProducts}
      blogs={blogs}
    />
  );
}
