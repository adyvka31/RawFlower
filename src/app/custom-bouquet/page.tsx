import {
  buildBreadcrumbSchema,
  buildCustomBouquetServiceSchema,
  buildMetadata,
} from '@/config/seo';
import { getStorefrontCustomBouquetItems } from '@/services/storefrontCache';
import { JsonLd } from '@/views/components/JsonLd';
import { CustomBouquetView } from '@/views/custom-bouquet/CustomBouquetView';

export const revalidate = 60;

export const metadata = buildMetadata({
  title: 'Custom Bouquet Studio Interaktif',
  description:
    'Rancang buket bunga sesuai selera Anda di studio interaktif Raw Flower: pilih kertas pembungkus, bunga segar, pita, dan aksesori tambahan.',
  path: '/custom-bouquet',
  keywords: ['custom bouquet', 'rangkai bunga sendiri', 'desain buket online'],
});

export default async function CustomBouquetPage() {
  const items = await getStorefrontCustomBouquetItems();

  return (
    <>
      <JsonLd
        data={[
          buildBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Custom Bouquet', path: '/custom-bouquet' },
          ]),
          buildCustomBouquetServiceSchema(),
        ]}
      />
      <CustomBouquetView items={items} />
    </>
  );
}
