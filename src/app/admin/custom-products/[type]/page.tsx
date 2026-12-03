import { RoutePlaceholder } from '@/views/components/RoutePlaceholder';

const TYPE_LABELS: Record<string, string> = {
  paper: 'Paper Item',
  flower: 'Flower Item',
  bow: 'Bows Item',
  additional: 'Additional Item',
};

export default async function AdminCustomProductTypePage({
  params,
}: {
  params: Promise<{ type: string }>;
}) {
  const { type } = await params;
  const label = TYPE_LABELS[type] ?? `Custom Item (${type})`;

  return (
    <RoutePlaceholder
      title={`Admin · ${label}`}
      route={`/admin/custom-products/${type}`}
      flowchart="Admin Dashboard (Flowchart 2)"
      description={`CRUD management for ${label} assets in the Custom Bouquet builder.`}
      sections={[
        `View ${label} (CustomBouquetController.listItemsByType('${type}'))`,
        `Create ${label} (CustomBouquetController.createCustomItem)`,
        `Edit ${label} (CustomBouquetController.updateCustomItem)`,
        `Delete ${label} (CustomBouquetController.deleteCustomItem)`,
      ]}
    />
  );
}
