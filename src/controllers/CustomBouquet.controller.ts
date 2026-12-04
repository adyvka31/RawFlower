import { calculateCustomBouquetPrice } from '@/config/commerce';
import { STORAGE_PATHS } from '@/config/collections';
import { triggerStorefrontRevalidate } from '@/lib/revalidateClient';
import { uploadFile } from '@/lib/storage';
import { isNonEmpty, isPositiveNumber } from '@/lib/validators';
import {
  CustomItemModel,
  type ActionResult,
  type CreateCustomItemInput,
  type CustomItem,
  type CustomItemType,
  type DroppedCustomItem,
  type UpdateCustomItemInput,
} from '@/models';

export const CustomBouquetController = {
  async listItemsByType(
    type: CustomItemType
  ): Promise<ActionResult<CustomItem[]>> {
    try {
      const items = await CustomItemModel.findByType(type);
      return { success: true, data: items };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch custom items',
      };
    }
  },

  async listAllCustomItems(): Promise<ActionResult<CustomItem[]>> {
    try {
      const items = await CustomItemModel.findAll();
      return { success: true, data: items };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch custom items',
      };
    }
  },

  async createCustomItem(
    input: CreateCustomItemInput,
    imageFile?: File
  ): Promise<ActionResult<CustomItem>> {
    if (!isNonEmpty(input.name)) {
      return { success: false, error: 'Item name is required.' };
    }
    if (!isPositiveNumber(input.price)) {
      return { success: false, error: 'Item price must be 0 or greater.' };
    }

    try {
      const imageUrl = imageFile
        ? await uploadFile(STORAGE_PATHS.CUSTOM_ITEMS, imageFile)
        : input.imageUrl;

      const created = await CustomItemModel.create({ ...input, imageUrl });
      triggerStorefrontRevalidate();
      return { success: true, data: created };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create custom item',
      };
    }
  },

  async updateCustomItem(
    id: string,
    input: UpdateCustomItemInput,
    imageFile?: File
  ): Promise<ActionResult> {
    try {
      const imageUrl = imageFile
        ? await uploadFile(STORAGE_PATHS.CUSTOM_ITEMS, imageFile)
        : input.imageUrl;

      await CustomItemModel.update(id, {
        ...input,
        ...(imageUrl !== undefined ? { imageUrl } : {}),
      });
      triggerStorefrontRevalidate();
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update custom item',
      };
    }
  },

  async deleteCustomItem(id: string): Promise<ActionResult> {
    try {
      await CustomItemModel.remove(id);
      triggerStorefrontRevalidate();
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete custom item',
      };
    }
  },

  calculateBouquetTotal(items: DroppedCustomItem[]): number {
    return calculateCustomBouquetPrice(items);
  },
};
