import type { MetadataRoute } from 'next';
import { SITE_CONFIG } from '@/config/seo';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/shop', '/blog', '/custom-bouquet', '/llms.txt'],
        disallow: [
          '/admin',
          '/admin/',
          '/cart',
          '/checkout',
          '/payment/',
          '/orders/',
          '/auth/',
          '/api/',
        ],
      },
    ],
    sitemap: `${SITE_CONFIG.url}/sitemap.xml`,
    host: SITE_CONFIG.url,
  };
}
