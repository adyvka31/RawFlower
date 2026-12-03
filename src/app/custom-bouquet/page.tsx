import {
  buildBreadcrumbSchema,
  buildCustomBouquetServiceSchema,
  buildMetadata,
} from '@/config/seo';
import { JsonLd } from '@/views/components/JsonLd';
import { RoutePlaceholder } from '@/views/components/RoutePlaceholder';

export const metadata = buildMetadata({
  title: 'Custom Bouquet Studio Interaktif',
  description:
    'Rancang buket bunga sesuai selera Anda di studio interaktif Raw Flower: pilih kertas pembungkus, bunga segar, pita, dan aksesori tambahan.',
  path: '/custom-bouquet',
  keywords: ['custom bouquet', 'rangkai bunga sendiri', 'desain buket online'],
});

export default function CustomBouquetPage() {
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
      <RoutePlaceholder
        title="Custom Bouquet Builder"
        route="/custom-bouquet"
        flowchart="Storefront (Flowchart 1)"
        description="Interactive drag-and-drop bouquet studio for registered users."
        sections={[
          'Draggable Item Palette (Paper, Flower, Bows, Additional)',
          'Drop Area Canvas',
          'Remove Item from Canvas',
          'Live Price Total (CustomBouquetController.calculateBouquetTotal)',
          'Checkout Action (Registered User -> /checkout)',
        ]}
      />
    </>
  );
}
