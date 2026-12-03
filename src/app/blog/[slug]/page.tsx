import type { Metadata } from 'next';
import { isFirebaseConfigured } from '@/config/firebase';
import {
  buildArticleSchema,
  buildBreadcrumbSchema,
  buildMetadata,
} from '@/config/seo';
import { BlogController } from '@/controllers';
import { JsonLd } from '@/views/components/JsonLd';
import { RoutePlaceholder } from '@/views/components/RoutePlaceholder';

async function loadArticle(slug: string) {
  if (!isFirebaseConfigured) return null;
  const res = await BlogController.getBlogDetail(slug);
  return res.success && res.data ? res.data.article : null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await loadArticle(slug);

  return buildMetadata({
    title: article ? article.title : slug.replace(/-/g, ' '),
    description:
      article?.excerpt ??
      'Baca artikel editorial dan inspirasi floral terbaru dari Raw Flower.',
    path: `/blog/${slug}`,
    image: article?.imageUrl,
    imageAlt: article?.title,
    type: 'article',
    publishedTime: article?.createdAt,
    modifiedTime: article?.updatedAt,
    authors: article ? [article.author] : undefined,
    keywords: article?.tags,
  });
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await loadArticle(slug);

  return (
    <>
      <JsonLd
        data={[
          buildBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Blog', path: '/blog' },
            { name: article?.title ?? slug, path: `/blog/${slug}` },
          ]),
          ...(article
            ? [
                buildArticleSchema({
                  slug: article.slug,
                  title: article.title,
                  excerpt: article.excerpt,
                  imageUrl: article.imageUrl,
                  author: article.author,
                  publishedAt: article.createdAt,
                  updatedAt: article.updatedAt,
                }),
              ]
            : []),
        ]}
      />
      <RoutePlaceholder
        title={`Detail Blog: ${article?.title ?? slug}`}
        route={`/blog/${slug}`}
        flowchart="Storefront (Flowchart 1)"
        description="Full article view with related articles menu."
        sections={[
          'Blog Title, Picture, and Content',
          'Related Articles Menu (loops back to /blog/[slug])',
          'Powered by BlogController.getBlogDetail(slug)',
        ]}
      />
    </>
  );
}
