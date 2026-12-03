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
import type { TimestampFields } from './types';

export interface Category extends TimestampFields {
  id: string;
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
  isPopular?: boolean;
}

export type CreateCategoryInput = Omit<Category, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateCategoryInput = Partial<CreateCategoryInput>;

export const CategoryModel = {
  async findAll(): Promise<Category[]> {
    const db = getFirebaseDb();
    const q = query(
      collection(db, COLLECTIONS.CATEGORIES),
      orderBy('name', 'asc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((item) => ({
      id: item.id,
      ...(item.data() as Omit<Category, 'id'>),
    }));
  },

  async findPopular(): Promise<Category[]> {
    const db = getFirebaseDb();
    const q = query(
      collection(db, COLLECTIONS.CATEGORIES),
      where('isPopular', '==', true)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((item) => ({
      id: item.id,
      ...(item.data() as Omit<Category, 'id'>),
    }));
  },

  async findById(id: string): Promise<Category | null> {
    const db = getFirebaseDb();
    const snapshot = await getDoc(doc(db, COLLECTIONS.CATEGORIES, id));
    if (!snapshot.exists()) return null;
    return {
      id: snapshot.id,
      ...(snapshot.data() as Omit<Category, 'id'>),
    };
  },

  async create(input: CreateCategoryInput): Promise<Category> {
    const db = getFirebaseDb();
    const now = new Date().toISOString();
    const payload: Omit<Category, 'id'> = {
      ...input,
      createdAt: now,
      updatedAt: now,
    };
    const created = await addDoc(collection(db, COLLECTIONS.CATEGORIES), payload);
    return { id: created.id, ...payload };
  },

  async update(id: string, input: UpdateCategoryInput): Promise<void> {
    const db = getFirebaseDb();
    await updateDoc(doc(db, COLLECTIONS.CATEGORIES, id), {
      ...input,
      updatedAt: new Date().toISOString(),
    });
  },

  async remove(id: string): Promise<void> {
    const db = getFirebaseDb();
    await deleteDoc(doc(db, COLLECTIONS.CATEGORIES, id));
  },
};
