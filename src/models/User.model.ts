import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { COLLECTIONS } from '@/config/collections';
import { getFirebaseDb } from '@/config/firebase';
import type { TimestampFields, UserRole } from './types';

export interface User extends TimestampFields {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  role: UserRole;
}

export type CreateUserInput = Omit<User, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateUserInput = Partial<Omit<User, 'id' | 'createdAt' | 'updatedAt'>>;

export const UserModel = {
  async findAll(): Promise<User[]> {
    const db = getFirebaseDb();
    const q = query(
      collection(db, COLLECTIONS.USERS),
      orderBy('createdAt', 'desc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((item) => ({
      id: item.id,
      ...(item.data() as Omit<User, 'id'>),
    }));
  },

  async findById(id: string): Promise<User | null> {
    const db = getFirebaseDb();
    const snapshot = await getDoc(doc(db, COLLECTIONS.USERS, id));
    if (!snapshot.exists()) return null;
    return {
      id: snapshot.id,
      ...(snapshot.data() as Omit<User, 'id'>),
    };
  },

  async create(id: string, input: CreateUserInput): Promise<User> {
    const db = getFirebaseDb();
    const now = new Date().toISOString();
    const payload: Omit<User, 'id'> = {
      ...input,
      createdAt: now,
      updatedAt: now,
    };
    await setDoc(doc(db, COLLECTIONS.USERS, id), payload);
    return { id, ...payload };
  },

  async update(id: string, input: UpdateUserInput): Promise<void> {
    const db = getFirebaseDb();
    await updateDoc(doc(db, COLLECTIONS.USERS, id), {
      ...input,
      updatedAt: new Date().toISOString(),
    });
  },

  async remove(id: string): Promise<void> {
    const db = getFirebaseDb();
    await deleteDoc(doc(db, COLLECTIONS.USERS, id));
  },
};
