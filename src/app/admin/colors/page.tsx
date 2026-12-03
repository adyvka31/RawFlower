import { RoutePlaceholder } from '@/views/components/RoutePlaceholder';

export default function AdminColorsPage() {
  return (
    <RoutePlaceholder
      title="Admin · Color"
      route="/admin/colors"
      flowchart="Admin Dashboard (Flowchart 2)"
      description="Manage wrapping paper color options for bouquets."
      sections={[
        'View Color (ColorController.listColors)',
        'Create Color (ColorController.createColor)',
        'Edit Color (ColorController.updateColor)',
        'Delete Color (ColorController.deleteColor)',
      ]}
    />
  );
}
