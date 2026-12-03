import { buildMetadata } from '@/config/seo';
import { SignInView } from '@/views/auth/AuthViews';

export const metadata = buildMetadata({
  title: 'Masuk Akun',
  path: '/auth/signin',
  noIndex: true,
});

export default function SignInPage() {
  return <SignInView />;
}
