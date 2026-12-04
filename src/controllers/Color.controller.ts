import { STORAGE_PATHS } from '@/config/collections';
import { triggerStorefrontRevalidate } from '@/lib/revalidateClient';
import { uploadFile } from '@/lib/storage';
import { isNonEmpty } from '@/lib/validators';
import {
  ColorModel,
  type ActionResult,
  type CreateColorInput,
  type PaperColor,
  type UpdateColorInput,
} from '@/models';

export const ColorController = {
  async listColors(): Promise<ActionResult<PaperColor[]>> {
    try {
      const colors = await ColorModel.findAll();
      return { success: true, data: colors };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch colors',
      };
    }
  },

  async createColor(
    input: CreateColorInput,
    imageFile?: File
  ): Promise<ActionResult<PaperColor>> {
    if (!isNonEmpty(input.name)) {
      return { success: false, error: 'Color name is required.' };
    }
    if (!isNonEmpty(input.hexCode)) {
      return { success: false, error: 'Hex code is required.' };
    }

    try {
      const imageUrl = imageFile
        ? await uploadFile(STORAGE_PATHS.COLORS, imageFile)
        : input.imageUrl;

      const created = await ColorModel.create({ ...input, imageUrl });
      triggerStorefrontRevalidate();
      return { success: true, data: created };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create color',
      };
    }
  },

  async updateColor(
    id: string,
    input: UpdateColorInput,
    imageFile?: File
  ): Promise<ActionResult> {
    try {
      const imageUrl = imageFile
        ? await uploadFile(STORAGE_PATHS.COLORS, imageFile)
        : input.imageUrl;

      await ColorModel.update(id, {
        ...input,
        ...(imageUrl !== undefined ? { imageUrl } : {}),
      });
      triggerStorefrontRevalidate();
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update color',
      };
    }
  },

  async deleteColor(id: string): Promise<ActionResult> {
    try {
      await ColorModel.remove(id);
      triggerStorefrontRevalidate();
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete color',
      };
    }
  },
};
