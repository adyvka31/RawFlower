import { STORAGE_PATHS } from '@/config/collections';
import { triggerStorefrontRevalidate } from '@/lib/revalidateClient';
import { uploadFile } from '@/lib/storage';
import { isNonEmpty, isSafeHttpOrRelativeUrl, sanitizeText } from '@/lib/validators';
import {
  SliderModel,
  type ActionResult,
  type CreateSliderInput,
  type Slider,
  type UpdateSliderInput,
} from '@/models';

export const SliderController = {
  async listSliders(): Promise<ActionResult<Slider[]>> {
    try {
      const sliders = await SliderModel.findAll();
      return { success: true, data: sliders };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch sliders',
      };
    }
  },

  async listActiveSliders(): Promise<ActionResult<Slider[]>> {
    try {
      const sliders = await SliderModel.findActive();
      return { success: true, data: sliders };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch active sliders',
      };
    }
  },

  async createSlider(
    input: CreateSliderInput,
    imageFile?: File
  ): Promise<ActionResult<Slider>> {
    if (!isNonEmpty(input.title)) {
      return { success: false, error: 'Slider title is required.' };
    }
    if (input.ctaLink && !isSafeHttpOrRelativeUrl(input.ctaLink)) {
      return { success: false, error: 'CTA link URL is not allowed.' };
    }

    try {
      const imageUrl = imageFile
        ? await uploadFile(STORAGE_PATHS.SLIDERS, imageFile)
        : input.imageUrl;

      const created = await SliderModel.create({
        ...input,
        title: sanitizeText(input.title, 120),
        imageUrl,
      });
      triggerStorefrontRevalidate();
      return { success: true, data: created };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create slider',
      };
    }
  },

  async updateSlider(
    id: string,
    input: UpdateSliderInput,
    imageFile?: File
  ): Promise<ActionResult> {
    if (input.ctaLink && !isSafeHttpOrRelativeUrl(input.ctaLink)) {
      return { success: false, error: 'CTA link URL is not allowed.' };
    }

    try {
      const imageUrl = imageFile
        ? await uploadFile(STORAGE_PATHS.SLIDERS, imageFile)
        : input.imageUrl;

      await SliderModel.update(id, {
        ...input,
        ...(imageUrl !== undefined ? { imageUrl } : {}),
      });
      triggerStorefrontRevalidate();
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update slider',
      };
    }
  },

  async deleteSlider(id: string): Promise<ActionResult> {
    try {
      await SliderModel.remove(id);
      triggerStorefrontRevalidate();
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete slider',
      };
    }
  },
};
