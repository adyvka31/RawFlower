import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import {
  SITE_CONFIG,
  buildLocalBusinessSchema,
  buildMetadata,
  buildOrganizationSchema,
  buildWebsiteSchema,
} from '@/config/seo';
import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';
import { JsonLd } from '@/views/components/JsonLd';
import '@/styles/globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#8c5a4a',
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.url),
  title: {
    default: `${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`,
    template: `%s | ${SITE_CONFIG.name}`,
  },
  ...buildMetadata({
    title: `${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`,
    path: '/',
  }),
  icons: {
    icon: [
      { url: '/images/brand/raw-flower-icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/images/brand/raw-flower-icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [
      { url: '/images/brand/raw-flower-icon-192.png', sizes: '192x192', type: 'image/png' },
    ],
  },
  manifest: '/manifest.webmanifest',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang={SITE_CONFIG.language}>
      <head>
        <link
          rel="preload"
          href="/fonts/very-vogue-display.otf"
          as="font"
          type="font/otf"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        <JsonLd
          data={[
            buildOrganizationSchema(),
            buildLocalBusinessSchema(),
            buildWebsiteSchema(),
          ]}
        />
        <AuthProvider>
          <CartProvider>{children}</CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
