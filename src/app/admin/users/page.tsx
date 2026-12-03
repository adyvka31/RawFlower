import { RoutePlaceholder } from '@/views/components/RoutePlaceholder';

export default function AdminUsersPage() {
  return (
    <RoutePlaceholder
      title="Admin · User"
      route="/admin/users"
      flowchart="Admin Dashboard (Flowchart 2)"
      description="View, edit roles/details, and remove registered users."
      sections={[
        'View All User (UserController.listAllUsers)',
        'Edit User (UserController.updateUser)',
        'Delete User (UserController.deleteUser)',
      ]}
    />
  );
}
