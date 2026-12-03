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

export interface Product extends TimestampFields {
  id: string;
  name: string;
  slug: string;
  price: number;
  description: string;
  images: string[];
  categoryId: string;
  availableColorIds: string[];
  additionalOptionIds: string[];
  isFeatured?: boolean;
  stock: number;
}

export type CreateProductInput = Omit<Product, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateProductInput = Partial<CreateProductInput>;

export const ProductModel = {
  async findAll(): Promise<Product[]> {
    const db = getFirebaseDb();
    const q = query(
      collection(db, COLLECTIONS.PRODUCTS),
      orderBy('createdAt', 'desc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((item) => ({
      id: item.id,
      ...(item.data() as Omit<Product, 'id'>),
    }));
  },

  async findByCategory(categoryId: string): Promise<Product[]> {
    const db = getFirebaseDb();
    const q = query(
      collection(db, COLLECTIONS.PRODUCTS),
      where('categoryId', '==', categoryId)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((item) => ({
      id: item.id,
      ...(item.data() as Omit<Product, 'id'>),
    }));
  },

  async findById(id: string): Promise<Product | null> {
    const db = getFirebaseDb();
    const snapshot = await getDoc(doc(db, COLLECTIONS.PRODUCTS, id));
    if (!snapshot.exists()) return null;
    return {
      id: snapshot.id,
      ...(snapshot.data() as Omit<Product, 'id'>),
    };
  },

  async create(input: CreateProductInput): Promise<Product> {
    const db = getFirebaseDb();
    const now = new Date().toISOString();
    const payload: Omit<Product, 'id'> = {
      ...input,
      createdAt: now,
      updatedAt: now,
    };
    const created = await addDoc(collection(db, COLLECTIONS.PRODUCTS), payload);
    return { id: created.id, ...payload };
  },

  async update(id: string, input: UpdateProductInput): Promise<void> {
    const db = getFirebaseDb();
    await updateDoc(doc(db, COLLECTIONS.PRODUCTS, id), {
      ...input,
      updatedAt: new Date().toISOString(),
    });
  },

  async remove(id: string): Promise<void> {
    const db = getFirebaseDb();
    await deleteDoc(doc(db, COLLECTIONS.PRODUCTS, id));
  },
};
