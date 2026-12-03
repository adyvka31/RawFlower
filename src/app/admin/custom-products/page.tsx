import { RoutePlaceholder } from '@/views/components/RoutePlaceholder';

export default function AdminCustomProductsPage() {
  return (
    <RoutePlaceholder
      title="Admin · Custom Product"
      route="/admin/custom-products"
      flowchart="Admin Dashboard (Flowchart 2)"
      description="Folder hub for Custom Bouquet builder materials."
      sections={[
        'Folder Paper Item -> /admin/custom-products/paper',
        'Folder Flower Item -> /admin/custom-products/flower',
        'Folder Bows Item -> /admin/custom-products/bow',
        'Folder Additional Item -> /admin/custom-products/additional',
      ]}
    />
  );
}
