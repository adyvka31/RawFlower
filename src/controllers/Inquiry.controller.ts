import {
  InquiryModel,
  type ActionResult,
  type CreateInquiryInput,
  type Inquiry,
  type InquiryStatus,
} from '@/models';
import { isValidEmail, sanitizeText } from '@/lib/validators';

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

  async listCustomerInquiries(
    userId: string,
    email?: string
  ): Promise<ActionResult<Inquiry[]>> {
    try {
      const data = await InquiryModel.findByCustomer(userId, email);
      return { success: true, data };
    } catch (error) {
      return {
        success: false,
        data: [],
        error: error instanceof Error ? error.message : 'Failed to load messages',
      };
    }
  },

  async submitInquiry(
    input: CreateInquiryInput
  ): Promise<ActionResult<Inquiry>> {
    try {
      const firstName = sanitizeText(input.firstName, 80);
      const lastName = sanitizeText(input.lastName, 80);
      const email = input.email.trim().toLowerCase();
      const message = sanitizeText(input.message, 2000);
      const topic = sanitizeText(input.topic, 80) || 'Custom Bouquet';
      const phone = sanitizeText(input.phone, 32);

      if (!firstName || !isValidEmail(email) || !message) {
        return { success: false, error: 'Lengkapi nama, email valid, dan pesan Anda.' };
      }
      const created = await InquiryModel.create({
        topic,
        firstName,
        lastName,
        email,
        phone,
        message,
        ...(input.userId ? { userId: input.userId } : {}),
      });
      return { success: true, data: created };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to submit inquiry',
      };
    }
  },

  async sendCustomerReply(
    id: string,
    replyText: string,
    adminNote?: string
  ): Promise<ActionResult> {
    try {
      const trimmed = replyText.trim();
      if (!trimmed) {
        return { success: false, error: 'Tulis balasan untuk pelanggan terlebih dahulu.' };
      }
      await InquiryModel.update(id, {
        adminReply: trimmed,
        repliedAt: new Date().toISOString(),
        status: 'replied',
        customerReadReply: false,
        ...(adminNote !== undefined ? { adminNote } : {}),
      });
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to send reply',
      };
    }
  },

  async markCustomerRepliesRead(ids: string[]): Promise<void> {
    if (ids.length === 0) return;
    await Promise.allSettled(
      ids.map((id) =>
        InquiryModel.update(id, {
          customerReadReply: true,
        })
      )
    );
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
