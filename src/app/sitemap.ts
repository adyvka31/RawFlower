import type { MetadataRoute } from 'next';
import { isFirebaseConfigured } from '@/config/firebase';
import { getAbsoluteUrl } from '@/config/seo';
import { BlogModel, ProductModel } from '@/models';

export const revalidate = 3600;

const SITEMAP_TIMEOUT_MS = 2500;

function toValidDate(value: string | undefined, fallback: Date): Date {
  if (!value) return fallback;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? fallback : parsed;
}

async function withTimeout<T>(promise: Promise<T>, fallback: T): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<T>((resolve) => {
        timer = setTimeout(() => resolve(fallback), SITEMAP_TIMEOUT_MS);
      }),
    ]);
  } catch {
    return fallback;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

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
    const [products, blogs] = await withTimeout(
      Promise.all([ProductModel.findAll(), BlogModel.findPublished()]),
      [[], []] as [Awaited<ReturnType<typeof ProductModel.findAll>>, Awaited<ReturnType<typeof BlogModel.findPublished>>]
    );

    const productRoutes: MetadataRoute.Sitemap = products.map((product) => ({
      url: getAbsoluteUrl(`/shop/${product.id}`),
      lastModified: toValidDate(product.updatedAt, now),
      changeFrequency: 'weekly',
      priority: 0.8,
    }));

    const blogRoutes: MetadataRoute.Sitemap = blogs.map((article) => ({
      url: getAbsoluteUrl(`/blog/${article.slug}`),
      lastModified: toValidDate(article.updatedAt, now),
      changeFrequency: 'monthly',
      priority: 0.75,
    }));

    return [...staticRoutes, ...productRoutes, ...blogRoutes];
  } catch {
    return staticRoutes;
  }
}
