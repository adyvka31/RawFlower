import { NextResponse } from 'next/server';
import { SITE_CONFIG, getAbsoluteUrl } from '@/config/seo';

export const revalidate = 3600;

export async function GET() {
  const lines = [
    `# ${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`,
    '',
    `> ${SITE_CONFIG.description}`,
    '',
    '## Storefront Navigation',
    `- [Home](${getAbsoluteUrl('/')}): Landing page dengan koleksi unggulan, kategori populer, testimoni pelanggan, dan form konsultasi Get In Touch.`,
    `- [Shop Collection](${getAbsoluteUrl('/shop')}): Katalog lengkap buket bunga segar, dried flowers, dan paket hadiah dengan filter kategori & pencarian (\`/shop?search={query}\`).`,
    `- [Custom Bouquet Studio](${getAbsoluteUrl('/custom-bouquet')}): Studio interaktif untuk merancang buket kustom dari wrapping paper, bunga, pita, dan aksesori tambahan.`,
    `- [Blog & Journal](${getAbsoluteUrl('/blog')}): Panduan perawatan bunga, inspirasi hadiah, dan artikel editorial florist.`,
    '',
    '## Store Details',
    `- Brand: ${SITE_CONFIG.legalName}`,
    `- Location: ${SITE_CONFIG.address.streetAddress}, ${SITE_CONFIG.address.addressLocality}, ${SITE_CONFIG.address.addressRegion} ${SITE_CONFIG.address.postalCode}`,
    `- Email: ${SITE_CONFIG.email}`,
    `- Hours: Senin – Minggu, 09:00 – 20:00 WIB`,
    `- Sitemap: ${getAbsoluteUrl('/sitemap.xml')}`,
  ];

  return new NextResponse(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  });
}
