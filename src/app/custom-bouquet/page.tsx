import { isFirebaseConfigured } from '@/config/firebase';
import {
  buildBreadcrumbSchema,
  buildCustomBouquetServiceSchema,
  buildMetadata,
} from '@/config/seo';
import { CustomBouquetController } from '@/controllers';
import { FALLBACK_CUSTOM_ITEMS } from '@/data/fallback';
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
  let items = FALLBACK_CUSTOM_ITEMS;

  if (isFirebaseConfigured) {
    try {
      const res = await CustomBouquetController.listAllCustomItems();
      if (res.success && res.data?.length) {
        items = res.data;
      }
    } catch {
      // Fallback to showcase builder materials
    }
  }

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
