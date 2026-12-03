import {
  addDoc,
  collection,
  deleteDoc,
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
import type { CustomItemType, TimestampFields } from './types';

export interface CustomItem extends TimestampFields {
  id: string;
  type: CustomItemType;
  name: string;
  price: number;
  imageUrl: string;
  zIndex?: number;
  isAvailable: boolean;
}

export type CreateCustomItemInput = Omit<CustomItem, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateCustomItemInput = Partial<CreateCustomItemInput>;

export const CustomItemModel = {
  async findAll(): Promise<CustomItem[]> {
    const db = getFirebaseDb();
    const q = query(
      collection(db, COLLECTIONS.CUSTOM_ITEMS),
      orderBy('name', 'asc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((item) => ({
      id: item.id,
      ...(item.data() as Omit<CustomItem, 'id'>),
    }));
  },

  async findByType(type: CustomItemType): Promise<CustomItem[]> {
    const db = getFirebaseDb();
    const q = query(
      collection(db, COLLECTIONS.CUSTOM_ITEMS),
      where('type', '==', type)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((item) => ({
      id: item.id,
      ...(item.data() as Omit<CustomItem, 'id'>),
    }));
  },

  async findById(id: string): Promise<CustomItem | null> {
    const db = getFirebaseDb();
    const snapshot = await getDoc(doc(db, COLLECTIONS.CUSTOM_ITEMS, id));
    if (!snapshot.exists()) return null;
    return {
      id: snapshot.id,
      ...(snapshot.data() as Omit<CustomItem, 'id'>),
    };
  },

  async create(input: CreateCustomItemInput): Promise<CustomItem> {
    const db = getFirebaseDb();
    const now = new Date().toISOString();
    const payload: Omit<CustomItem, 'id'> = {
      ...input,
      createdAt: now,
      updatedAt: now,
    };
    const created = await addDoc(collection(db, COLLECTIONS.CUSTOM_ITEMS), payload);
    return { id: created.id, ...payload };
  },

  async update(id: string, input: UpdateCustomItemInput): Promise<void> {
    const db = getFirebaseDb();
    await updateDoc(doc(db, COLLECTIONS.CUSTOM_ITEMS, id), {
      ...input,
      updatedAt: new Date().toISOString(),
    });
  },

  async remove(id: string): Promise<void> {
    const db = getFirebaseDb();
    await deleteDoc(doc(db, COLLECTIONS.CUSTOM_ITEMS, id));
  },
};
