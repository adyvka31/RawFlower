import { doc, getDoc, setDoc } from 'firebase/firestore';
import { COLLECTIONS } from '@/config/collections';
import { getFirebaseDb } from '@/config/firebase';
import type { CustomItemType } from './types';

export interface DroppedCustomItem {
  instanceId: string;
  itemId: string;
  type: CustomItemType;
  name: string;
  price: number;
  imageUrl: string;
  x: number;
  y: number;
  zIndex: number;
}

export interface CartItem {
  id: string;
  kind: 'product' | 'custom_bouquet';
  productId?: string;
  name: string;
  imageUrl?: string;
  unitPrice: number;
  quantity: number;
  selectedColorId?: string;
  selectedColorName?: string;
  selectedAdditionalIds?: string[];
  selectedAdditionalNames?: string[];
  customItems?: DroppedCustomItem[];
}

export interface Cart {
  userId: string;
  items: CartItem[];
  updatedAt: string;
}

function omitUndefinedFields(item: CartItem): CartItem {
  const sanitized: CartItem = {
    id: item.id,
    kind: item.kind,
    name: item.name,
    unitPrice: item.unitPrice,
    quantity: item.quantity,
  };
  if (item.productId !== undefined) sanitized.productId = item.productId;
  if (item.imageUrl !== undefined) sanitized.imageUrl = item.imageUrl;
  if (item.selectedColorId !== undefined) {
    sanitized.selectedColorId = item.selectedColorId;
  }
  if (item.selectedColorName !== undefined) {
    sanitized.selectedColorName = item.selectedColorName;
  }
  if (item.selectedAdditionalIds !== undefined) {
    sanitized.selectedAdditionalIds = item.selectedAdditionalIds;
  }
  if (item.selectedAdditionalNames !== undefined) {
    sanitized.selectedAdditionalNames = item.selectedAdditionalNames;
  }
  if (item.customItems !== undefined) {
    sanitized.customItems = item.customItems;
  }
  return sanitized;
}

export const CartModel = {
  async getByUserId(userId: string): Promise<Cart> {
    const db = getFirebaseDb();
    const snapshot = await getDoc(doc(db, COLLECTIONS.CARTS, userId));
    if (!snapshot.exists()) {
      return {
        userId,
        items: [],
        updatedAt: new Date().toISOString(),
      };
    }
    return snapshot.data() as Cart;
  },

  async save(userId: string, items: CartItem[]): Promise<Cart> {
    const db = getFirebaseDb();
    const sanitizedItems = items.map(omitUndefinedFields);
    const cart: Cart = {
      userId,
      items: sanitizedItems,
      updatedAt: new Date().toISOString(),
    };
    await setDoc(doc(db, COLLECTIONS.CARTS, userId), cart);
    return cart;
  },

  async clear(userId: string): Promise<void> {
    await this.save(userId, []);
  },
};
