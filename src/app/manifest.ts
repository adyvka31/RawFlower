import type { MetadataRoute } from 'next';
import { SITE_CONFIG } from '@/config/seo';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`,
    short_name: SITE_CONFIG.name,
    description: SITE_CONFIG.description,
    start_url: '/',
    display: 'standalone',
    background_color: '#faf7f2',
    theme_color: '#8c5a4a',
    lang: 'id',
    icons: [
      {
        src: '/images/brand/raw-flower-icon-192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/images/brand/raw-flower-icon-512.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  };
}
