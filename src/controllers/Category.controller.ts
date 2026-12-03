import { STORAGE_PATHS } from '@/config/collections';
import { slugify } from '@/lib/format';
import { uploadFile } from '@/lib/storage';
import { isNonEmpty } from '@/lib/validators';
import {
  CategoryModel,
  type ActionResult,
  type Category,
  type CreateCategoryInput,
  type UpdateCategoryInput,
} from '@/models';

export const CategoryController = {
  async listCategories(): Promise<ActionResult<Category[]>> {
    try {
      const categories = await CategoryModel.findAll();
      return { success: true, data: categories };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch categories',
      };
    }
  },

  async listPopularCategories(): Promise<ActionResult<Category[]>> {
    try {
      const categories = await CategoryModel.findPopular();
      return { success: true, data: categories };
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error ? error.message : 'Failed to fetch popular categories',
      };
    }
  },

  async createCategory(
    input: Omit<CreateCategoryInput, 'slug'> & { slug?: string },
    imageFile?: File
  ): Promise<ActionResult<Category>> {
    if (!isNonEmpty(input.name)) {
      return { success: false, error: 'Category name is required.' };
    }

    try {
      const imageUrl = imageFile
        ? await uploadFile(STORAGE_PATHS.CATEGORIES, imageFile)
        : input.imageUrl;

      const created = await CategoryModel.create({
        ...input,
        slug: input.slug?.trim() || slugify(input.name),
        imageUrl,
      });
      return { success: true, data: created };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create category',
      };
    }
  },

  async updateCategory(
    id: string,
    input: UpdateCategoryInput,
    imageFile?: File
  ): Promise<ActionResult> {
    try {
      const imageUrl = imageFile
        ? await uploadFile(STORAGE_PATHS.CATEGORIES, imageFile)
        : input.imageUrl;

      await CategoryModel.update(id, {
        ...input,
        ...(input.name && !input.slug ? { slug: slugify(input.name) } : {}),
        ...(imageUrl !== undefined ? { imageUrl } : {}),
      });
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update category',
      };
    }
  },

  async deleteCategory(id: string): Promise<ActionResult> {
    try {
      await CategoryModel.remove(id);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete category',
      };
    }
  },
};
