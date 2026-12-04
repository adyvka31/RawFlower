import { STORAGE_PATHS } from '@/config/collections';
import { uploadFile } from '@/lib/storage';
import { isNonEmpty } from '@/lib/validators';
import {
  CartModel,
  OrderModel,
  type ActionResult,
  type CartItem,
  type Order,
  type OrderStatus,
  type PaymentMethod,
  type ShippingAddress,
  type ShippingOption,
} from '@/models';
import { CartController } from './Cart.controller';

interface CheckoutInput {
  items: CartItem[];
  address: ShippingAddress;
  shipping: ShippingOption;
  paymentMethod: PaymentMethod;
}

interface PaymentConfirmationData {
  proofFile?: File;
  userId?: string;
}

export const CheckoutController = {
  async createOrder(
    userId: string,
    checkoutInput: CheckoutInput
  ): Promise<ActionResult<Order>> {
    if (!isNonEmpty(userId)) {
      return {
        success: false,
        error: 'Silakan masuk terlebih dahulu untuk membuat pesanan.',
      };
    }
    if (!checkoutInput.items.length) {
      return { success: false, error: 'Cannot checkout with an empty cart.' };
    }
    if (
      !isNonEmpty(checkoutInput.address.recipientName) ||
      !isNonEmpty(checkoutInput.address.phone) ||
      !isNonEmpty(checkoutInput.address.street) ||
      !isNonEmpty(checkoutInput.address.city)
    ) {
      return { success: false, error: 'Please complete the shipping address.' };
    }

    try {
      const subtotal = CartController.calculateCartTotal(checkoutInput.items);
      const shippingCost = Math.max(0, checkoutInput.shipping.cost);
      const totalAmount = subtotal + shippingCost;

      const order = await OrderModel.create({
        userId,
        items: checkoutInput.items,
        address: checkoutInput.address,
        shipping: checkoutInput.shipping,
        paymentMethod: checkoutInput.paymentMethod,
        subtotal,
        shippingCost,
        totalAmount,
        status: 'pending',
      });

      await CartModel.clear(userId);
      return { success: true, data: order };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create order',
      };
    }
  },

  async confirmPayment(
    orderId: string,
    paymentData?: PaymentConfirmationData
  ): Promise<ActionResult> {
    if (!isNonEmpty(paymentData?.userId)) {
      return {
        success: false,
        error: 'Silakan masuk terlebih dahulu untuk mengonfirmasi pembayaran.',
      };
    }

    try {
      let paymentProofUrl: string | undefined;
      if (paymentData?.proofFile && paymentData.userId) {
        paymentProofUrl = await uploadFile(
          `${STORAGE_PATHS.PAYMENT_PROOFS}/${paymentData.userId}`,
          paymentData.proofFile
        );
      }

      await OrderModel.update(orderId, {
        status: 'paid',
        ...(paymentProofUrl ? { paymentProofUrl } : {}),
      });
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to confirm payment',
      };
    }
  },

  async getOrderStatus(orderId: string): Promise<ActionResult<Order>> {
    try {
      const order = await OrderModel.findById(orderId);
      if (!order) {
        return { success: false, error: 'Order not found.' };
      }
      return { success: true, data: order };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get order status',
      };
    }
  },

  async listUserOrders(userId: string): Promise<ActionResult<Order[]>> {
    if (!isNonEmpty(userId)) {
      return { success: false, error: 'User ID is required.' };
    }
    try {
      const orders = await OrderModel.findByUserId(userId);
      return { success: true, data: orders };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to list orders',
      };
    }
  },

  async updateOrderStatus(
    orderId: string,
    status: OrderStatus,
    extras?: { trackingNumber?: string; adminNote?: string }
  ): Promise<ActionResult> {
    try {
      await OrderModel.update(orderId, {
        status,
        ...(extras?.trackingNumber !== undefined
          ? { trackingNumber: extras.trackingNumber }
          : {}),
        ...(extras?.adminNote !== undefined
          ? { adminNote: extras.adminNote }
          : {}),
      });
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update order status',
      };
    }
  },
};
