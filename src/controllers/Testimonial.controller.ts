import { triggerStorefrontRevalidate } from '@/lib/revalidateClient';
import {
  TestimonialModel,
  type ActionResult,
  type CreateTestimonialInput,
  type Testimonial,
  type UpdateTestimonialInput,
} from '@/models';

export const TestimonialController = {
  async listTestimonials(onlyActive = false): Promise<ActionResult<Testimonial[]>> {
    try {
      const data = onlyActive
        ? await TestimonialModel.findActive()
        : await TestimonialModel.findAll();
      return { success: true, data };
    } catch (error) {
      return {
        success: false,
        data: [],
        error: error instanceof Error ? error.message : 'Failed to load testimonials',
      };
    }
  },

  async createTestimonial(
    input: CreateTestimonialInput
  ): Promise<ActionResult<Testimonial>> {
    try {
      if (!input.quote.trim() || !input.author.trim()) {
        return { success: false, error: 'Quote dan nama pelanggan wajib diisi.' };
      }
      const created = await TestimonialModel.create({
        ...input,
        quote: input.quote.trim(),
        author: input.author.trim(),
        role: input.role.trim() || 'Verified Customer',
      });
      triggerStorefrontRevalidate();
      return { success: true, data: created };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create testimonial',
      };
    }
  },

  async updateTestimonial(
    id: string,
    input: UpdateTestimonialInput
  ): Promise<ActionResult> {
    try {
      await TestimonialModel.update(id, input);
      triggerStorefrontRevalidate();
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update testimonial',
      };
    }
  },

  async deleteTestimonial(id: string): Promise<ActionResult> {
    try {
      await TestimonialModel.remove(id);
      triggerStorefrontRevalidate();
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete testimonial',
      };
    }
  },
};
