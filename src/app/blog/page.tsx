import { buildBreadcrumbSchema, buildMetadata } from '@/config/seo';
import { getStorefrontBlogListData } from '@/services/storefrontCache';
import { BlogListView } from '@/views/blog/BlogListView';
import { JsonLd } from '@/views/components/JsonLd';

export const revalidate = 60;

export const metadata = buildMetadata({
  title: 'Blog & Jurnal Floral',
  description:
    'Artikel seputar perawatan bunga segar, makna warna bunga, tips memilih buket hadiah, dan cerita studio Raw Flower.',
  path: '/blog',
  keywords: ['blog bunga', 'perawatan buket bunga', 'makna bunga'],
});

export default async function BlogPage() {
  const { blogs, sliders } = await getStorefrontBlogListData();

  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Blog', path: '/blog' },
        ])}
      />
      <BlogListView blogs={blogs} sliders={sliders} />
    </>
  );
}
