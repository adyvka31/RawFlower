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
} from 'firebase/firestore';
import { COLLECTIONS } from '@/config/collections';
import { getFirebaseDb } from '@/config/firebase';
import type { TimestampFields } from './types';

export interface PaperColor extends TimestampFields {
  id: string;
  name: string;
  hexCode: string;
  imageUrl?: string;
  isAvailable: boolean;
}

export type CreateColorInput = Omit<PaperColor, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateColorInput = Partial<CreateColorInput>;

export const ColorModel = {
  async findAll(): Promise<PaperColor[]> {
    const db = getFirebaseDb();
    const q = query(
      collection(db, COLLECTIONS.COLORS),
      orderBy('name', 'asc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((item) => ({
      id: item.id,
      ...(item.data() as Omit<PaperColor, 'id'>),
    }));
  },

  async findById(id: string): Promise<PaperColor | null> {
    const db = getFirebaseDb();
    const snapshot = await getDoc(doc(db, COLLECTIONS.COLORS, id));
    if (!snapshot.exists()) return null;
    return {
      id: snapshot.id,
      ...(snapshot.data() as Omit<PaperColor, 'id'>),
    };
  },

  async create(input: CreateColorInput): Promise<PaperColor> {
    const db = getFirebaseDb();
    const now = new Date().toISOString();
    const payload: Omit<PaperColor, 'id'> = {
      ...input,
      createdAt: now,
      updatedAt: now,
    };
    const created = await addDoc(collection(db, COLLECTIONS.COLORS), payload);
    return { id: created.id, ...payload };
  },

  async update(id: string, input: UpdateColorInput): Promise<void> {
    const db = getFirebaseDb();
    await updateDoc(doc(db, COLLECTIONS.COLORS, id), {
      ...input,
      updatedAt: new Date().toISOString(),
    });
  },

  async remove(id: string): Promise<void> {
    const db = getFirebaseDb();
    await deleteDoc(doc(db, COLLECTIONS.COLORS, id));
  },
};
