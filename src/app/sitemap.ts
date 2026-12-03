import type { MetadataRoute } from 'next';
import { isFirebaseConfigured } from '@/config/firebase';
import { getAbsoluteUrl } from '@/config/seo';
import { BlogModel, ProductModel } from '@/models';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: getAbsoluteUrl('/'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    {
      url: getAbsoluteUrl('/shop'),
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: getAbsoluteUrl('/custom-bouquet'),
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.85,
    },
    {
      url: getAbsoluteUrl('/blog'),
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.85,
    },
  ];

  if (!isFirebaseConfigured) {
    return staticRoutes;
  }

  try {
    const [products, blogs] = await Promise.all([
      ProductModel.findAll(),
      BlogModel.findPublished(),
    ]);

    const productRoutes: MetadataRoute.Sitemap = products.map((product) => ({
      url: getAbsoluteUrl(`/shop/${product.id}`),
      lastModified: new Date(product.updatedAt || now),
      changeFrequency: 'weekly',
      priority: 0.8,
    }));

    const blogRoutes: MetadataRoute.Sitemap = blogs.map((article) => ({
      url: getAbsoluteUrl(`/blog/${article.slug}`),
      lastModified: new Date(article.updatedAt || now),
      changeFrequency: 'monthly',
      priority: 0.75,
    }));

    return [...staticRoutes, ...productRoutes, ...blogRoutes];
  } catch {
    return staticRoutes;
  }
}
