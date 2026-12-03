import type { Metadata } from 'next';
import {
  buildArticleSchema,
  buildBreadcrumbSchema,
  buildMetadata,
} from '@/config/seo';
import { getStorefrontBlogDetail } from '@/services/storefrontCache';
import { BlogDetailView } from '@/views/blog/BlogDetailView';
import { JsonLd } from '@/views/components/JsonLd';

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { article } = await getStorefrontBlogDetail(slug);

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
  const { article, relatedArticles } = await getStorefrontBlogDetail(slug);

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
