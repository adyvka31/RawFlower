import { buildMetadata } from '@/config/seo';
import { RoutePlaceholder } from '@/views/components/RoutePlaceholder';

export const metadata = buildMetadata({
  title: 'Masuk Akun',
  path: '/auth/signin',
  noIndex: true,
});

export default function SignInPage() {
  return (
    <RoutePlaceholder
      title="Sign In"
      route="/auth/signin"
      flowchart="Storefront (Flowchart 1)"
      description="Customer and admin authentication via Firebase Auth."
      sections={[
        'Email & Password Sign In (AuthController.signIn)',
        'Link to /auth/signup ("Don\'t have an account?")',
      ]}
    />
  );
}
