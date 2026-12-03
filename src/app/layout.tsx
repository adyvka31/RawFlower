import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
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

const veryVogue = localFont({
  src: [
    {
      path: '../assets/fonts/very-vogue-display.otf',
      weight: '400',
      style: 'normal',
    },
    {
      path: '../assets/fonts/very-vogue-display-italic.otf',
      weight: '400',
      style: 'italic',
    },
  ],
  variable: '--font-very-vogue',
  display: 'swap',
});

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
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/icon-192.png', sizes: '192x192', type: 'image/png' }],
  },
  manifest: '/manifest.webmanifest',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang={SITE_CONFIG.language} className={veryVogue.variable}>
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
