import {
  calculateCustomBouquetPrice,
  findAuthoritativeCourier,
} from '@/config/commerce';
import { STORAGE_PATHS } from '@/config/collections';
import { uploadFile } from '@/lib/storage';
import { isNonEmpty, isSafeHttpOrRelativeUrl, sanitizeText } from '@/lib/validators';
import {
  CartModel,
  CustomItemModel,
  OrderModel,
  ProductModel,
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
    if (!checkoutInput.items.length || checkoutInput.items.length > 50) {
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

    const authoritativeCourier = findAuthoritativeCourier(
      checkoutInput.shipping.courier,
      checkoutInput.shipping.service
    );
    if (!authoritativeCourier) {
      return {
        success: false,
        error: 'Metode pengiriman tidak valid.',
      };
    }

    try {
      const [catalogProducts, catalogCustomItems] = await Promise.all([
        ProductModel.findAll().catch(() => []),
        CustomItemModel.findAll().catch(() => []),
      ]);
      const productMap = new Map(catalogProducts.map((p) => [p.id, p]));
      const customItemMap = new Map(catalogCustomItems.map((ci) => [ci.id, ci]));

      const verifiedItems: CartItem[] = [];
      for (const rawItem of checkoutInput.items) {
        const qty = Math.min(99, Math.max(1, Math.floor(rawItem.quantity)));

        if (rawItem.kind === 'custom_bouquet') {
          if (!rawItem.customItems?.length) {
            return {
              success: false,
              error: 'Item custom bouquet tidak valid atau kosong.',
            };
          }
          const verifiedCustomItems = rawItem.customItems.map((ci) => {
            const authItem = customItemMap.get(ci.itemId);
            return authItem
              ? {
                  ...ci,
                  name: authItem.name,
                  price: Math.max(0, authItem.price),
                  imageUrl: authItem.imageUrl || ci.imageUrl,
                }
              : {
                  ...ci,
                  price: Math.max(0, Number(ci.price) || 0),
                };
          });
          verifiedItems.push({
            ...rawItem,
            name: sanitizeText(rawItem.name, 80) || 'Custom Bouquet Studio',
            quantity: qty,
            customItems: verifiedCustomItems,
            unitPrice: calculateCustomBouquetPrice(verifiedCustomItems),
          });
          continue;
        }

        const authProduct = rawItem.productId
          ? productMap.get(rawItem.productId)
          : undefined;
        if (authProduct) {
          if (authProduct.stock < qty) {
            return {
              success: false,
              error: `Stok "${authProduct.name}" tidak mencukupi (tersisa ${authProduct.stock}).`,
            };
          }
          const selectedAddSet = new Set(rawItem.selectedAdditionalIds ?? []);
          const matchedAdds = catalogCustomItems.filter(
            (ci) => ci.type === 'additional' && selectedAddSet.has(ci.id)
          );
          const extraPrice = matchedAdds.reduce(
            (sum, add) => sum + Math.max(0, add.price),
            0
          );
          verifiedItems.push({
            ...rawItem,
            name: authProduct.name,
            quantity: qty,
            unitPrice: authProduct.price + extraPrice,
          });
        } else {
          verifiedItems.push({
            ...rawItem,
            name: sanitizeText(rawItem.name, 140),
            quantity: qty,
            unitPrice: Math.max(0, Number(rawItem.unitPrice) || 0),
          });
        }
      }

      const subtotal = CartController.calculateCartTotal(verifiedItems);
      const shippingCost = authoritativeCourier.cost;
      const totalAmount = subtotal + shippingCost;

      if (totalAmount <= 0) {
        return {
          success: false,
          error: 'Total pesanan tidak valid.',
        };
      }

      const sanitizedAddress: ShippingAddress = {
        recipientName: sanitizeText(checkoutInput.address.recipientName, 120),
        phone: sanitizeText(checkoutInput.address.phone, 32),
        street: sanitizeText(checkoutInput.address.street, 280),
        city: sanitizeText(checkoutInput.address.city, 100),
        postalCode: sanitizeText(checkoutInput.address.postalCode, 16),
        ...(checkoutInput.address.notes
          ? { notes: sanitizeText(checkoutInput.address.notes, 300) }
          : {}),
      };

      const order = await OrderModel.create({
        userId,
        items: verifiedItems,
        address: sanitizedAddress,
        shipping: {
          courier: authoritativeCourier.courier,
          service: authoritativeCourier.service,
          cost: authoritativeCourier.cost,
          estimatedDays: authoritativeCourier.estimatedDays,
        },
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
      const existingOrder = await OrderModel.findById(orderId);
      if (!existingOrder) {
        return { success: false, error: 'Pesanan tidak ditemukan.' };
      }
      if (existingOrder.userId !== paymentData?.userId) {
        return {
          success: false,
          error: 'Anda tidak memiliki izin mengakses pesanan ini.',
        };
      }
      if (existingOrder.status !== 'pending') {
        return {
          success: false,
          error: 'Pembayaran untuk pesanan ini sudah dikonfirmasi sebelumnya.',
        };
      }

      let paymentProofUrl: string | undefined;
      if (paymentData?.proofFile && paymentData.userId) {
        paymentProofUrl = await uploadFile(
          `${STORAGE_PATHS.PAYMENT_PROOFS}/${paymentData.userId}`,
          paymentData.proofFile
        );
        if (!isSafeHttpOrRelativeUrl(paymentProofUrl)) {
          return {
            success: false,
            error: 'URL bukti pembayaran tidak valid.',
          };
        }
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
          ? { trackingNumber: sanitizeText(extras.trackingNumber, 80) }
          : {}),
        ...(extras?.adminNote !== undefined
          ? { adminNote: sanitizeText(extras.adminNote, 500) }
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
