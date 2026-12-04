import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  updateDoc,
  where,
} from 'firebase/firestore';
import { COLLECTIONS } from '@/config/collections';
import { getFirebaseDb } from '@/config/firebase';
import type { TimestampFields } from './types';

export interface Testimonial extends TimestampFields {
  id: string;
  quote: string;
  author: string;
  role: string;
  variant: 0 | 1 | 2;
  tiltDeg: number;
  order: number;
  isActive: boolean;
}

export type CreateTestimonialInput = Omit<
  Testimonial,
  'id' | 'createdAt' | 'updatedAt'
>;
export type UpdateTestimonialInput = Partial<CreateTestimonialInput>;

export const TestimonialModel = {
  async findAll(): Promise<Testimonial[]> {
    const db = getFirebaseDb();
    const q = query(
      collection(db, COLLECTIONS.TESTIMONIALS),
      orderBy('order', 'asc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((item) => ({
      id: item.id,
      ...(item.data() as Omit<Testimonial, 'id'>),
    }));
  },

  async findActive(): Promise<Testimonial[]> {
    const db = getFirebaseDb();
    const q = query(
      collection(db, COLLECTIONS.TESTIMONIALS),
      where('isActive', '==', true)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs
      .map((item) => ({
        id: item.id,
        ...(item.data() as Omit<Testimonial, 'id'>),
      }))
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  },

  async create(input: CreateTestimonialInput): Promise<Testimonial> {
    const db = getFirebaseDb();
    const now = new Date().toISOString();
    const payload: Omit<Testimonial, 'id'> = {
      ...input,
      createdAt: now,
      updatedAt: now,
    };
    const docRef = await addDoc(collection(db, COLLECTIONS.TESTIMONIALS), payload);
    return { id: docRef.id, ...payload };
  },

  async update(id: string, input: UpdateTestimonialInput): Promise<void> {
    const db = getFirebaseDb();
    await updateDoc(doc(db, COLLECTIONS.TESTIMONIALS, id), {
      ...input,
      updatedAt: new Date().toISOString(),
    });
  },

  async remove(id: string): Promise<void> {
    const db = getFirebaseDb();
    await deleteDoc(doc(db, COLLECTIONS.TESTIMONIALS, id));
  },
};
