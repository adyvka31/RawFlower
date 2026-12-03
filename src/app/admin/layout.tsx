import type { ReactNode } from 'react';
import { buildMetadata } from '@/config/seo';

export const metadata = buildMetadata({
  title: 'Admin Dashboard',
  path: '/admin',
  noIndex: true,
});

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
