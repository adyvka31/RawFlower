import { buildBreadcrumbSchema, buildMetadata } from '@/config/seo';
import { JsonLd } from '@/views/components/JsonLd';
import { RoutePlaceholder } from '@/views/components/RoutePlaceholder';

export const metadata = buildMetadata({
  title: 'Blog & Jurnal Floral',
  description:
    'Artikel seputar perawatan bunga segar, makna warna bunga, tips memilih buket hadiah, dan cerita studio Raw Flower.',
  path: '/blog',
  keywords: ['blog bunga', 'perawatan buket bunga', 'makna bunga'],
});

export default function BlogPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Blog', path: '/blog' },
        ])}
      />
      <RoutePlaceholder
        title="Blog Page"
        route="/blog"
        flowchart="Storefront (Flowchart 1)"
        description="Editorial floral stories, care tips, and inspiration from Raw Flower."
        sections={[
          'Blog Menu & Article Grid',
          'Powered by BlogController.listBlogs()',
          'Navigates to /blog/[slug] on article click',
        ]}
      />
    </>
  );
}
