import { buildMetadata } from '@/config/seo';
import { RoutePlaceholder } from '@/views/components/RoutePlaceholder';

export const metadata = buildMetadata({
  title: 'Daftar Akun',
  path: '/auth/signup',
  noIndex: true,
});

export default function SignUpPage() {
  return (
    <RoutePlaceholder
      title="Sign Up"
      route="/auth/signup"
      flowchart="Storefront (Flowchart 1)"
      description="Create a new Raw Flower customer account."
      sections={[
        'Registration Form (Name, Email, Password)',
        'Creates Firebase Auth user + Firestore users/{uid} profile',
        'Redirects to Sign In / Storefront',
      ]}
    />
  );
}
