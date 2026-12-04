import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  updateDoc,
  where,
} from 'firebase/firestore';
import { COLLECTIONS } from '@/config/collections';
import { getFirebaseDb } from '@/config/firebase';
import type { CartItem } from './Cart.model';
import type { OrderStatus, TimestampFields } from './types';

export interface ShippingAddress {
  recipientName: string;
  phone: string;
  street: string;
  city: string;
  postalCode: string;
  notes?: string;
}

export interface ShippingOption {
  courier: string;
  service: string;
  cost: number;
  estimatedDays?: string;
}

export interface PaymentMethod {
  type: 'bank_transfer' | 'ewallet' | 'qris' | 'cod';
  provider: string;
}

export interface Order extends TimestampFields {
  id: string;
  userId: string;
  items: CartItem[];
  address: ShippingAddress;
  shipping: ShippingOption;
  paymentMethod: PaymentMethod;
  subtotal: number;
  shippingCost: number;
  totalAmount: number;
  status: OrderStatus;
  paymentProofUrl?: string;
  trackingNumber?: string;
  adminNote?: string;
}

type CreateOrderInput = Omit<Order, 'id' | 'createdAt' | 'updatedAt'>;
type UpdateOrderInput = Partial<Omit<Order, 'id' | 'createdAt' | 'updatedAt'>>;

export const OrderModel = {
  async findAll(): Promise<Order[]> {
    const db = getFirebaseDb();
    const q = query(
      collection(db, COLLECTIONS.ORDERS),
      orderBy('createdAt', 'desc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((item) => ({
      id: item.id,
      ...(item.data() as Omit<Order, 'id'>),
    }));
  },

  async findByUserId(userId: string): Promise<Order[]> {
    const db = getFirebaseDb();
    const q = query(
      collection(db, COLLECTIONS.ORDERS),
      where('userId', '==', userId)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs
      .map((item) => ({
        id: item.id,
        ...(item.data() as Omit<Order, 'id'>),
      }))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async findById(id: string): Promise<Order | null> {
    const db = getFirebaseDb();
    const snapshot = await getDoc(doc(db, COLLECTIONS.ORDERS, id));
    if (!snapshot.exists()) return null;
    return {
      id: snapshot.id,
      ...(snapshot.data() as Omit<Order, 'id'>),
    };
  },

  async create(input: CreateOrderInput): Promise<Order> {
    const db = getFirebaseDb();
    const now = new Date().toISOString();
    const payload: Omit<Order, 'id'> = {
      ...input,
      createdAt: now,
      updatedAt: now,
    };
    const created = await addDoc(collection(db, COLLECTIONS.ORDERS), payload);
    return { id: created.id, ...payload };
  },

  async updateStatus(id: string, status: OrderStatus): Promise<void> {
    const db = getFirebaseDb();
    await updateDoc(doc(db, COLLECTIONS.ORDERS, id), {
      status,
      updatedAt: new Date().toISOString(),
    });
  },

  async update(id: string, input: UpdateOrderInput): Promise<void> {
    const db = getFirebaseDb();
    await updateDoc(doc(db, COLLECTIONS.ORDERS, id), {
      ...input,
      updatedAt: new Date().toISOString(),
    });
  },
};
