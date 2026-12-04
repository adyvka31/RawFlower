import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  updateDoc,
} from 'firebase/firestore';
import { COLLECTIONS } from '@/config/collections';
import { getFirebaseDb } from '@/config/firebase';
import type { TimestampFields } from './types';

export type InquiryStatus = 'unread' | 'read' | 'replied';

export interface Inquiry extends TimestampFields {
  id: string;
  topic: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  message: string;
  status: InquiryStatus;
  adminNote?: string;
}

export type CreateInquiryInput = Omit<
  Inquiry,
  'id' | 'status' | 'createdAt' | 'updatedAt'
>;
export type UpdateInquiryInput = Partial<
  Pick<Inquiry, 'status' | 'adminNote'>
>;

export const InquiryModel = {
  async findAll(): Promise<Inquiry[]> {
    const db = getFirebaseDb();
    const q = query(
      collection(db, COLLECTIONS.INQUIRIES),
      orderBy('createdAt', 'desc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((item) => {
      const raw = item.data() as Omit<Inquiry, 'id'>;
      return {
        id: item.id,
        ...raw,
        status: raw.status ?? 'unread',
      };
    });
  },

  async create(input: CreateInquiryInput): Promise<Inquiry> {
    const db = getFirebaseDb();
    const now = new Date().toISOString();
    const payload: Omit<Inquiry, 'id'> = {
      ...input,
      status: 'unread',
      createdAt: now,
      updatedAt: now,
    };
    const docRef = await addDoc(collection(db, COLLECTIONS.INQUIRIES), payload);
    return { id: docRef.id, ...payload };
  },

  async update(id: string, input: UpdateInquiryInput): Promise<void> {
    const db = getFirebaseDb();
    await updateDoc(doc(db, COLLECTIONS.INQUIRIES, id), {
      ...input,
      updatedAt: new Date().toISOString(),
    });
  },

  async remove(id: string): Promise<void> {
    const db = getFirebaseDb();
    await deleteDoc(doc(db, COLLECTIONS.INQUIRIES, id));
  },
};
