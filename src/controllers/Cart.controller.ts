import { calculateCustomBouquetPrice } from '@/config/commerce';
import {
  CartModel,
  CustomItemModel,
  ProductModel,
  type ActionResult,
  type Cart,
  type CartItem,
  type DroppedCustomItem,
} from '@/models';
import { sanitizeText } from '@/lib/validators';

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

/**
 * Normalizes custom bouquet item pricing when loading or saving cart items so
 * the studio crafting fee and item sum stay consistent across Studio and Cart.
 */
function normalizeCartItemPricing(item: CartItem): CartItem {
  if (item.kind === 'custom_bouquet' && item.customItems?.length) {
    const verifiedTotal = calculateCustomBouquetPrice(item.customItems);
    if (item.unitPrice !== verifiedTotal) {
      return { ...item, unitPrice: verifiedTotal };
    }
  }
  return item;
}

export const CartController = {
  async getCart(userId: string): Promise<ActionResult<Cart>> {
    try {
      const cart = await CartModel.getByUserId(userId);
      const normalizedItems = cart.items.map(normalizeCartItemPricing);
      const changed = normalizedItems.some(
        (it, idx) => it.unitPrice !== cart.items[idx]?.unitPrice
      );
      if (changed) {
        const saved = await CartModel.save(userId, normalizedItems);
        return { success: true, data: saved };
      }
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
      const quantity = Math.min(99, Math.max(1, Math.floor(payload.quantity ?? 1)));
      const [cart, catalogProduct, catalogAdditionals] = await Promise.all([
        CartModel.getByUserId(userId),
        ProductModel.findById(payload.productId).catch(() => null),
        CustomItemModel.findByType('additional').catch(() => []),
      ]);

      let verifiedUnitPrice = Math.max(0, Number(payload.unitPrice) || 0);
      let verifiedName = sanitizeText(payload.name, 140);
      let verifiedAdditionalNames = payload.selectedAdditionalNames ?? [];

      if (catalogProduct) {
        if (catalogProduct.stock <= 0) {
          return {
            success: false,
            error: 'Stok produk sedang habis.',
          };
        }
        verifiedName = catalogProduct.name;
        const selectedAddSet = new Set(payload.selectedAdditionalIds ?? []);
        const matchedAdds = catalogAdditionals.filter(
          (add) =>
            selectedAddSet.has(add.id) &&
            (catalogProduct.additionalOptionIds.length === 0 ||
              catalogProduct.additionalOptionIds.includes(add.id))
        );
        const extraPrice = matchedAdds.reduce(
          (sum, add) => sum + Math.max(0, add.price),
          0
        );
        verifiedUnitPrice = catalogProduct.price + extraPrice;
        verifiedAdditionalNames = matchedAdds.map((add) => add.name);
      }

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

      const nextItems = cart.items.map(normalizeCartItemPricing);
      if (existingIndex >= 0) {
        const current = nextItems[existingIndex];
        const nextQty = current.quantity + quantity;
        if (catalogProduct && nextQty > catalogProduct.stock) {
          return {
            success: false,
            error: `Maksimal stok tersedia hanya ${catalogProduct.stock} buket.`,
          };
        }
        nextItems[existingIndex] = {
          ...current,
          unitPrice: verifiedUnitPrice,
          quantity: nextQty,
        };
      } else {
        if (catalogProduct && quantity > catalogProduct.stock) {
          return {
            success: false,
            error: `Maksimal stok tersedia hanya ${catalogProduct.stock} buket.`,
          };
        }
        const newItem: CartItem = {
          id: `${payload.productId}-${Date.now()}`,
          kind: 'product',
          productId: payload.productId,
          name: verifiedName,
          unitPrice: verifiedUnitPrice,
          quantity,
          selectedAdditionalIds: payload.selectedAdditionalIds ?? [],
          selectedAdditionalNames: verifiedAdditionalNames,
          ...(payload.imageUrl ? { imageUrl: payload.imageUrl } : {}),
          ...(payload.selectedColorId
            ? { selectedColorId: payload.selectedColorId }
            : {}),
          ...(payload.selectedColorName
            ? { selectedColorName: sanitizeText(payload.selectedColorName, 80) }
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
      const [cart, catalogCustomItems] = await Promise.all([
        CartModel.getByUserId(userId),
        CustomItemModel.findAll().catch(() => []),
      ]);

      const catalogMap = new Map(catalogCustomItems.map((ci) => [ci.id, ci]));
      const verifiedCustomItems: DroppedCustomItem[] = items.map((entry) => {
        const authoritative = catalogMap.get(entry.itemId);
        return authoritative
          ? {
              ...entry,
              name: authoritative.name,
              price: Math.max(0, authoritative.price),
              imageUrl: authoritative.imageUrl || entry.imageUrl,
            }
          : {
              ...entry,
              price: Math.max(0, Number(entry.price) || 0),
            };
      });

      const total = calculateCustomBouquetPrice(verifiedCustomItems);

      const bouquetItem: CartItem = {
        id: `custom-${Date.now()}`,
        kind: 'custom_bouquet',
        name: sanitizeText(label, 60) || 'Custom Bouquet Studio',
        imageUrl: verifiedCustomItems[0]?.imageUrl,
        unitPrice: total,
        quantity: 1,
        customItems: verifiedCustomItems,
      };

      const nextItems = [...cart.items.map(normalizeCartItemPricing), bouquetItem];
      const saved = await CartModel.save(userId, nextItems);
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
      const safeQty = Math.min(99, Math.floor(qty));
      const cart = await CartModel.getByUserId(userId);
      const nextItems =
        safeQty <= 0
          ? cart.items.filter((item) => item.id !== itemId).map(normalizeCartItemPricing)
          : cart.items.map((item) =>
              item.id === itemId
                ? normalizeCartItemPricing({ ...item, quantity: safeQty })
                : normalizeCartItemPricing(item)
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
      const nextItems = cart.items
        .filter((item) => item.id !== itemId)
        .map(normalizeCartItemPricing);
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
    return items.reduce(
      (sum, item) =>
        sum +
        Math.max(0, Number(item.unitPrice) || 0) *
          Math.max(1, Math.floor(item.quantity)),
      0
    );
  },
};
