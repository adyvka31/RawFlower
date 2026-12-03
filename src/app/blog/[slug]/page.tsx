import type { Metadata } from 'next';
import { isFirebaseConfigured } from '@/config/firebase';
import {
  buildArticleSchema,
  buildBreadcrumbSchema,
  buildMetadata,
} from '@/config/seo';
import { BlogController } from '@/controllers';
import { FALLBACK_BLOGS } from '@/data/fallback';
import { BlogDetailView } from '@/views/blog/BlogDetailView';
import { JsonLd } from '@/views/components/JsonLd';

export const revalidate = 60;

async function resolveBlog(slug: string) {
  if (isFirebaseConfigured) {
    try {
      const res = await BlogController.getBlogDetail(slug);
      if (res.success && res.data) {
        return res.data;
      }
    } catch {
      // Fallback
    }
  }

  const article =
    FALLBACK_BLOGS.find((b) => b.slug === slug || b.id === slug) ??
    FALLBACK_BLOGS[0];
  const relatedArticles = FALLBACK_BLOGS.filter(
    (b) => b.id !== article.id
  ).slice(0, 3);

  return { article, relatedArticles };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { article } = await resolveBlog(slug);

  return buildMetadata({
    title: article.title,
    description: article.excerpt,
    path: `/blog/${slug}`,
    image: article.imageUrl,
    imageAlt: article.title,
    type: 'article',
    publishedTime: article.createdAt,
    modifiedTime: article.updatedAt,
    authors: [article.author],
    keywords: article.tags,
  });
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { article, relatedArticles } = await resolveBlog(slug);

  return (
    <>
      <JsonLd
        data={[
          buildBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Blog', path: '/blog' },
            { name: article.title, path: `/blog/${slug}` },
          ]),
          buildArticleSchema({
            slug: article.slug,
            title: article.title,
            excerpt: article.excerpt,
            imageUrl: article.imageUrl,
            author: article.author,
            publishedAt: article.createdAt,
            updatedAt: article.updatedAt,
          }),
        ]}
      />
      <BlogDetailView article={article} relatedArticles={relatedArticles} />
    </>
  );
}
