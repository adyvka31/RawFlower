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
    const cart: Cart = {
      userId,
      items,
      updatedAt: new Date().toISOString(),
    };
    await setDoc(doc(db, COLLECTIONS.CARTS, userId), cart);
    return cart;
  },

  async clear(userId: string): Promise<void> {
    await this.save(userId, []);
  },
};
