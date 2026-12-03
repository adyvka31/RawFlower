import { RoutePlaceholder } from '@/views/components/RoutePlaceholder';

export default function AdminCategoriesPage() {
  return (
    <RoutePlaceholder
      title="Admin · Category"
      route="/admin/categories"
      flowchart="Admin Dashboard (Flowchart 2)"
      description="CRUD management for product categories and popular category highlights."
      sections={[
        'View Category (CategoryController.listCategories)',
        'Create Category (CategoryController.createCategory)',
        'Edit Category (CategoryController.updateCategory)',
        'Delete Category (CategoryController.deleteCategory)',
      ]}
    />
  );
}
