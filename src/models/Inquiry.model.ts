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

export type InquiryStatus = 'unread' | 'read' | 'replied';

export interface Inquiry extends TimestampFields {
  id: string;
  userId?: string;
  topic: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  message: string;
  status: InquiryStatus;
  adminNote?: string;
  adminReply?: string;
  repliedAt?: string;
  customerReadReply?: boolean;
}

export type CreateInquiryInput = Omit<
  Inquiry,
  'id' | 'status' | 'createdAt' | 'updatedAt'
>;
export type UpdateInquiryInput = Partial<
  Pick<
    Inquiry,
    'status' | 'adminNote' | 'adminReply' | 'repliedAt' | 'customerReadReply'
  >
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

  async findByCustomer(userId: string, email?: string): Promise<Inquiry[]> {
    const db = getFirebaseDb();
    const queries = [
      getDocs(
        query(collection(db, COLLECTIONS.INQUIRIES), where('userId', '==', userId))
      ),
    ];
    const normalizedEmail = email?.trim().toLowerCase();
    if (normalizedEmail) {
      queries.push(
        getDocs(
          query(
            collection(db, COLLECTIONS.INQUIRIES),
            where('email', '==', normalizedEmail)
          )
        )
      );
    }

    const snapshots = await Promise.allSettled(queries);
    const map = new Map<string, Inquiry>();
    let fulfilledCount = 0;
    let firstError: unknown = null;

    snapshots.forEach((snapRes) => {
      if (snapRes.status === 'fulfilled') {
        fulfilledCount += 1;
        snapRes.value.docs.forEach((item) => {
          const raw = item.data() as Omit<Inquiry, 'id'>;
          map.set(item.id, {
            id: item.id,
            ...raw,
            status: raw.status ?? 'unread',
          });
        });
      } else if (!firstError) {
        firstError = snapRes.reason;
      }
    });

    if (fulfilledCount === 0 && firstError) {
      throw firstError instanceof Error
        ? firstError
        : new Error('Missing or insufficient permissions.');
    }

    return Array.from(map.values()).sort((a, b) =>
      (b.createdAt ?? '').localeCompare(a.createdAt ?? '')
    );
  },

  async create(input: CreateInquiryInput): Promise<Inquiry> {
    const db = getFirebaseDb();
    const now = new Date().toISOString();
    const payload: Omit<Inquiry, 'id'> = {
      topic: input.topic,
      firstName: input.firstName,
      lastName: input.lastName,
      email: input.email.trim().toLowerCase(),
      phone: input.phone,
      message: input.message,
      ...(input.userId ? { userId: input.userId } : {}),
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
