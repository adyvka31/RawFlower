import { RoutePlaceholder } from '@/views/components/RoutePlaceholder';

export default function AdminBlogsPage() {
  return (
    <RoutePlaceholder
      title="Admin · Blog"
      route="/admin/blogs"
      flowchart="Admin Dashboard (Flowchart 2)"
      description="Manage editorial articles and publishing status."
      sections={[
        'View Blog (BlogController.listBlogs)',
        'Create Blog (BlogController.createBlog)',
        'Edit Blog (BlogController.updateBlog)',
        'Delete Blog (BlogController.deleteBlog)',
      ]}
    />
  );
}
