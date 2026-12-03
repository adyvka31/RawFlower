import { RoutePlaceholder } from '@/views/components/RoutePlaceholder';

export default function AdminDashboardPage() {
  return (
    <RoutePlaceholder
      title="Admin Dashboard"
      route="/admin"
      flowchart="Admin Dashboard (Flowchart 2)"
      description="Central administration portal for Raw Flower."
      sections={[
        'Product Management (/admin/products)',
        'Category Management (/admin/categories)',
        'User Management (/admin/users)',
        'Color Management (/admin/colors)',
        'Slider Management (/admin/sliders)',
        'Blog Management (/admin/blogs)',
        'Custom Product Folders (/admin/custom-products)',
        'Sign Out Action',
      ]}
    />
  );
}
