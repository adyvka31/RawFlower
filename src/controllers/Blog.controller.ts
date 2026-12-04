import { STORAGE_PATHS } from '@/config/collections';
import { slugify } from '@/lib/format';
import { triggerStorefrontRevalidate } from '@/lib/revalidateClient';
import { uploadFile } from '@/lib/storage';
import { isNonEmpty } from '@/lib/validators';
import {
  BlogModel,
  type ActionResult,
  type Blog,
  type CreateBlogInput,
  type UpdateBlogInput,
} from '@/models';

interface BlogDetailData {
  article: Blog;
  relatedArticles: Blog[];
}

export const BlogController = {
  async listBlogs(onlyPublished = true): Promise<ActionResult<Blog[]>> {
    try {
      const blogs = onlyPublished
        ? await BlogModel.findPublished()
        : await BlogModel.findAll();
      return { success: true, data: blogs };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch blogs',
      };
    }
  },

  async getBlogDetail(slug: string): Promise<ActionResult<BlogDetailData>> {
    try {
      const article = await BlogModel.findBySlug(slug);
      if (!article) {
        return { success: false, error: 'Article not found.' };
      }
      const relatedArticles = await BlogModel.findRelated(article.id, 3);
      return { success: true, data: { article, relatedArticles } };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch blog detail',
      };
    }
  },

  async createBlog(
    input: Omit<CreateBlogInput, 'slug'> & { slug?: string },
    imageFile?: File
  ): Promise<ActionResult<Blog>> {
    if (!isNonEmpty(input.title)) {
      return { success: false, error: 'Blog title is required.' };
    }
    if (!isNonEmpty(input.content)) {
      return { success: false, error: 'Blog content is required.' };
    }

    try {
      const imageUrl = imageFile
        ? await uploadFile(STORAGE_PATHS.BLOGS, imageFile)
        : input.imageUrl;

      const created = await BlogModel.create({
        ...input,
        slug: input.slug?.trim() || slugify(input.title),
        imageUrl,
      });
      triggerStorefrontRevalidate();
      return { success: true, data: created };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create blog',
      };
    }
  },

  async updateBlog(
    id: string,
    input: UpdateBlogInput,
    imageFile?: File
  ): Promise<ActionResult> {
    try {
      const imageUrl = imageFile
        ? await uploadFile(STORAGE_PATHS.BLOGS, imageFile)
        : input.imageUrl;

      await BlogModel.update(id, {
        ...input,
        ...(input.title && !input.slug ? { slug: slugify(input.title) } : {}),
        ...(imageUrl !== undefined ? { imageUrl } : {}),
      });
      triggerStorefrontRevalidate();
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update blog',
      };
    }
  },

  async deleteBlog(id: string): Promise<ActionResult> {
    try {
      await BlogModel.remove(id);
      triggerStorefrontRevalidate();
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete blog',
      };
    }
  },
};
