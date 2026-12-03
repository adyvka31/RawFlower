import {
  CartModel,
  type ActionResult,
  type Cart,
  type CartItem,
  type DroppedCustomItem,
} from '@/models';
import { CustomBouquetController } from './CustomBouquet.controller';

export interface AddProductCartPayload {
  productId: string;
  name: string;
  imageUrl?: string;
  unitPrice: number;
  quantity?: number;
  selectedColorId?: string;
  selectedColorName?: string;
  selectedAdditionalIds?: string[];
  selectedAdditionalNames?: string[];
}

export const CartController = {
  async getCart(userId: string): Promise<ActionResult<Cart>> {
    try {
      const cart = await CartModel.getByUserId(userId);
      return { success: true, data: cart };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to load cart',
      };
    }
  },

  async addProductToCart(
    userId: string,
    payload: AddProductCartPayload
  ): Promise<ActionResult<Cart>> {
    try {
      const cart = await CartModel.getByUserId(userId);
      const quantity = Math.max(1, payload.quantity ?? 1);
      const additionalKey = (payload.selectedAdditionalIds ?? []).slice().sort().join(',');

      const existingIndex = cart.items.findIndex(
        (item) =>
          item.kind === 'product' &&
          item.productId === payload.productId &&
          (item.selectedColorId ?? '') === (payload.selectedColorId ?? '') &&
          (item.selectedColorName ?? '') === (payload.selectedColorName ?? '') &&
          (item.selectedAdditionalIds ?? []).slice().sort().join(',') ===
            additionalKey
      );

      const nextItems = [...cart.items];
      if (existingIndex >= 0) {
        const current = nextItems[existingIndex];
        nextItems[existingIndex] = {
          ...current,
          quantity: current.quantity + quantity,
        };
      } else {
        const newItem: CartItem = {
          id: `${payload.productId}-${Date.now()}`,
          kind: 'product',
          productId: payload.productId,
          name: payload.name,
          unitPrice: payload.unitPrice,
          quantity,
          selectedAdditionalIds: payload.selectedAdditionalIds ?? [],
          selectedAdditionalNames: payload.selectedAdditionalNames ?? [],
          ...(payload.imageUrl ? { imageUrl: payload.imageUrl } : {}),
          ...(payload.selectedColorId
            ? { selectedColorId: payload.selectedColorId }
            : {}),
          ...(payload.selectedColorName
            ? { selectedColorName: payload.selectedColorName }
            : {}),
        };
        nextItems.push(newItem);
      }

      const saved = await CartModel.save(userId, nextItems);
      return { success: true, data: saved };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to add product to cart',
      };
    }
  },

  async addCustomBouquetToCart(
    userId: string,
    items: DroppedCustomItem[],
    label = 'Custom Bouquet'
  ): Promise<ActionResult<Cart>> {
    if (items.length === 0) {
      return { success: false, error: 'Custom bouquet must contain at least one item.' };
    }

    try {
      const cart = await CartModel.getByUserId(userId);
      const total = CustomBouquetController.calculateBouquetTotal(items);

      const bouquetItem: CartItem = {
        id: `custom-${Date.now()}`,
        kind: 'custom_bouquet',
        name: label,
        imageUrl: items[0]?.imageUrl,
        unitPrice: total,
        quantity: 1,
        customItems: items,
      };

      const saved = await CartModel.save(userId, [...cart.items, bouquetItem]);
      return { success: true, data: saved };
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error ? error.message : 'Failed to add custom bouquet to cart',
      };
    }
  },

  async updateItemQuantity(
    userId: string,
    itemId: string,
    qty: number
  ): Promise<ActionResult<Cart>> {
    try {
      const cart = await CartModel.getByUserId(userId);
      const nextItems =
        qty <= 0
          ? cart.items.filter((item) => item.id !== itemId)
          : cart.items.map((item) =>
              item.id === itemId ? { ...item, quantity: qty } : item
            );

      const saved = await CartModel.save(userId, nextItems);
      return { success: true, data: saved };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update cart quantity',
      };
    }
  },

  async removeItem(userId: string, itemId: string): Promise<ActionResult<Cart>> {
    try {
      const cart = await CartModel.getByUserId(userId);
      const nextItems = cart.items.filter((item) => item.id !== itemId);
      const saved = await CartModel.save(userId, nextItems);
      return { success: true, data: saved };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to remove item from cart',
      };
    }
  },

  async clearCart(userId: string): Promise<ActionResult> {
    try {
      await CartModel.clear(userId);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to clear cart',
      };
    }
  },

  calculateCartTotal(items: CartItem[]): number {
    return items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  },
};
