import { buildMetadata } from '@/config/seo';
import { SignUpView } from '@/views/auth/AuthViews';

export const metadata = buildMetadata({
  title: 'Daftar Akun',
  path: '/auth/signup',
  noIndex: true,
});

export default function SignUpPage() {
  return <SignUpView />;
}
