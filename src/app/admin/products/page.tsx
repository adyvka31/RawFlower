import { RoutePlaceholder } from '@/views/components/RoutePlaceholder';

export default function AdminProductsPage() {
  return (
    <RoutePlaceholder
      title="Admin · Product"
      route="/admin/products"
      flowchart="Admin Dashboard (Flowchart 2)"
      description="CRUD management for Raw Flower storefront products."
      sections={[
        'View Product (ProductController.listProducts)',
        'Create Product (ProductController.createProduct)',
        'Edit Product (ProductController.updateProduct)',
        'Delete Product (ProductController.deleteProduct)',
      ]}
    />
  );
}
