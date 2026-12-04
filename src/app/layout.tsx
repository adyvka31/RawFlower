import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import localFont from 'next/font/local';
import { Suspense, type ReactNode } from 'react';
import {
  SITE_CONFIG,
  buildLocalBusinessSchema,
  buildMetadata,
  buildOrganizationSchema,
  buildWebsiteSchema,
} from '@/config/seo';
import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';
import { WishlistProvider } from '@/context/WishlistContext';
import { JsonLd } from '@/views/components/JsonLd';
import { NavigationProgress } from '@/views/components/NavigationProgress';
import { PositionAwareButtons } from '@/views/components/PositionAwareButtons';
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

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#4e2a1e',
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
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim()
    ? {
        verification: {
          google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION.trim(),
        },
      }
    : {}),
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang={SITE_CONFIG.language}
      className={`${veryVogue.variable} ${plusJakarta.variable}`}
    >
      <body>
        <JsonLd
          data={[
            buildOrganizationSchema(),
            buildLocalBusinessSchema(),
            buildWebsiteSchema(),
          ]}
        />
        <AuthProvider>
          <WishlistProvider>
            <CartProvider>
              <Suspense fallback={null}>
                <NavigationProgress />
              </Suspense>
              <PositionAwareButtons />
              {children}
            </CartProvider>
          </WishlistProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
