import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  updateDoc,
  where,
} from 'firebase/firestore';
import { COLLECTIONS } from '@/config/collections';
import { getFirebaseDb } from '@/config/firebase';
import type { TimestampFields } from './types';

export interface Blog extends TimestampFields {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  imageUrl: string;
  author: string;
  tags: string[];
  isPublished: boolean;
}

export type CreateBlogInput = Omit<Blog, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateBlogInput = Partial<CreateBlogInput>;

export const BlogModel = {
  async findAll(): Promise<Blog[]> {
    const db = getFirebaseDb();
    const q = query(
      collection(db, COLLECTIONS.BLOGS),
      orderBy('createdAt', 'desc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((item) => ({
      id: item.id,
      ...(item.data() as Omit<Blog, 'id'>),
    }));
  },

  async findPublished(): Promise<Blog[]> {
    const db = getFirebaseDb();
    const q = query(
      collection(db, COLLECTIONS.BLOGS),
      where('isPublished', '==', true),
      orderBy('createdAt', 'desc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((item) => ({
      id: item.id,
      ...(item.data() as Omit<Blog, 'id'>),
    }));
  },

  async findById(id: string): Promise<Blog | null> {
    const db = getFirebaseDb();
    const snapshot = await getDoc(doc(db, COLLECTIONS.BLOGS, id));
    if (!snapshot.exists()) return null;
    return {
      id: snapshot.id,
      ...(snapshot.data() as Omit<Blog, 'id'>),
    };
  },

  async findBySlug(slug: string): Promise<Blog | null> {
    const db = getFirebaseDb();
    const q = query(
      collection(db, COLLECTIONS.BLOGS),
      where('slug', '==', slug),
      limit(1)
    );
    const snapshot = await getDocs(q);
    if (snapshot.empty) return null;
    const item = snapshot.docs[0];
    return {
      id: item.id,
      ...(item.data() as Omit<Blog, 'id'>),
    };
  },

  async findRelated(excludeId: string, maxCount = 3): Promise<Blog[]> {
    const published = await this.findPublished();
    return published.filter((article) => article.id !== excludeId).slice(0, maxCount);
  },

  async create(input: CreateBlogInput): Promise<Blog> {
    const db = getFirebaseDb();
    const now = new Date().toISOString();
    const payload: Omit<Blog, 'id'> = {
      ...input,
      createdAt: now,
      updatedAt: now,
    };
    const created = await addDoc(collection(db, COLLECTIONS.BLOGS), payload);
    return { id: created.id, ...payload };
  },

  async update(id: string, input: UpdateBlogInput): Promise<void> {
    const db = getFirebaseDb();
    await updateDoc(doc(db, COLLECTIONS.BLOGS, id), {
      ...input,
      updatedAt: new Date().toISOString(),
    });
  },

  async remove(id: string): Promise<void> {
    const db = getFirebaseDb();
    await deleteDoc(doc(db, COLLECTIONS.BLOGS, id));
  },
};
