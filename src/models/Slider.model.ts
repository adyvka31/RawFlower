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

export interface Slider extends TimestampFields {
  id: string;
  title: string;
  subtitle?: string;
  imageUrl: string;
  ctaLabel?: string;
  ctaLink?: string;
  order: number;
  isActive: boolean;
}

export type CreateSliderInput = Omit<Slider, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateSliderInput = Partial<CreateSliderInput>;

export const SliderModel = {
  async findAll(): Promise<Slider[]> {
    const db = getFirebaseDb();
    const q = query(
      collection(db, COLLECTIONS.SLIDERS),
      orderBy('order', 'asc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((item) => ({
      id: item.id,
      ...(item.data() as Omit<Slider, 'id'>),
    }));
  },

  async findActive(): Promise<Slider[]> {
    const db = getFirebaseDb();
    const q = query(
      collection(db, COLLECTIONS.SLIDERS),
      where('isActive', '==', true),
      orderBy('order', 'asc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((item) => ({
      id: item.id,
      ...(item.data() as Omit<Slider, 'id'>),
    }));
  },

  async findById(id: string): Promise<Slider | null> {
    const db = getFirebaseDb();
    const snapshot = await getDoc(doc(db, COLLECTIONS.SLIDERS, id));
    if (!snapshot.exists()) return null;
    return {
      id: snapshot.id,
      ...(snapshot.data() as Omit<Slider, 'id'>),
    };
  },

  async create(input: CreateSliderInput): Promise<Slider> {
    const db = getFirebaseDb();
    const now = new Date().toISOString();
    const payload: Omit<Slider, 'id'> = {
      ...input,
      createdAt: now,
      updatedAt: now,
    };
    const created = await addDoc(collection(db, COLLECTIONS.SLIDERS), payload);
    return { id: created.id, ...payload };
  },

  async update(id: string, input: UpdateSliderInput): Promise<void> {
    const db = getFirebaseDb();
    await updateDoc(doc(db, COLLECTIONS.SLIDERS, id), {
      ...input,
      updatedAt: new Date().toISOString(),
    });
  },

  async remove(id: string): Promise<void> {
    const db = getFirebaseDb();
    await deleteDoc(doc(db, COLLECTIONS.SLIDERS, id));
  },
};
