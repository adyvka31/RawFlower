import {
  InquiryModel,
  type ActionResult,
  type CreateInquiryInput,
  type Inquiry,
  type InquiryStatus,
} from '@/models';

export const InquiryController = {
  async listInquiries(): Promise<ActionResult<Inquiry[]>> {
    try {
      const data = await InquiryModel.findAll();
      return { success: true, data };
    } catch (error) {
      return {
        success: false,
        data: [],
        error: error instanceof Error ? error.message : 'Failed to load inquiries',
      };
    }
  },

  async submitInquiry(
    input: CreateInquiryInput
  ): Promise<ActionResult<Inquiry>> {
    try {
      if (!input.firstName.trim() || !input.email.trim() || !input.message.trim()) {
        return { success: false, error: 'Lengkapi nama, email, dan pesan Anda.' };
      }
      const created = await InquiryModel.create({
        topic: input.topic,
        firstName: input.firstName.trim(),
        lastName: input.lastName.trim(),
        email: input.email.trim(),
        phone: input.phone.trim(),
        message: input.message.trim(),
      });
      return { success: true, data: created };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to submit inquiry',
      };
    }
  },

  async updateInquiryStatus(
    id: string,
    status: InquiryStatus,
    adminNote?: string
  ): Promise<ActionResult> {
    try {
      await InquiryModel.update(id, {
        status,
        ...(adminNote !== undefined ? { adminNote } : {}),
      });
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update inquiry',
      };
    }
  },

  async deleteInquiry(id: string): Promise<ActionResult> {
    try {
      await InquiryModel.remove(id);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete inquiry',
      };
    }
  },
};
