import { isFirebaseConfigured } from '@/config/firebase';
import { buildBreadcrumbSchema, buildMetadata } from '@/config/seo';
import { BlogController, SliderController } from '@/controllers';
import { FALLBACK_BLOGS, FALLBACK_SLIDERS } from '@/data/fallback';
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
  let blogs = FALLBACK_BLOGS;
  let sliders = FALLBACK_SLIDERS;

  if (isFirebaseConfigured) {
    try {
      const [blogRes, slideRes] = await Promise.all([
        BlogController.listBlogs(true),
        SliderController.listActiveSliders(),
      ]);
      if (blogRes.success && blogRes.data?.length) blogs = blogRes.data;
      if (slideRes.success && slideRes.data?.length) sliders = slideRes.data;
    } catch {
      // Fallback safely
    }
  }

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
