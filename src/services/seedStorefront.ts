import { collection, doc, getDocs, setDoc } from 'firebase/firestore';
import { COLLECTIONS } from '@/config/collections';
import { getFirebaseDb, isFirebaseConfigured } from '@/config/firebase';
import {
  FALLBACK_BLOGS,
  FALLBACK_CATEGORIES,
  FALLBACK_COLORS,
  FALLBACK_CUSTOM_ITEMS,
  FALLBACK_PRODUCTS,
  FALLBACK_SLIDERS,
} from '@/data/fallback';
import { LANDING_TESTIMONIALS } from '@/data/testimonials';
import { triggerStorefrontRevalidate } from '@/lib/revalidateClient';

const SEED_FILENAMES = [
  'blog-cover-1',
  'blog-cover-2',
  'blog-cover-3',
  'blog-cover-4',
  'blog-cover-5',
  'blog-cover-6',
  'blog-cover-7',
  'blog-cover-8',
  'bouquet-cart-sample-1',
  'bouquet-cart-sample-2',
  'bouquet-popular-showcase',
  'bouquet-rose',
  'bouquet-sample-1',
  'bouquet-sunflower',
  'bouquet-white-rose',
  'flower-sunflower-1',
  'flower-sunflower-2',
  'flower-sunflower-3',
  'flower-sunflower-4',
  'paper-brown-wrap',
  'paper-rose-wrap',
  'paper-white-wrap',
  'sample-drop-item',
  'shop-slider-1',
  'shop-slider-2',
  'shop-slider-3',
  'package-spring-bouquet',
  'package-graduation-bouquet',
] as const;

function toStableSeedUrl(src?: string): string | undefined {
  if (!src) return undefined;
  if (src.startsWith('/seed-assets/') || src.startsWith('http')) {
    return src;
  }
  const matched = SEED_FILENAMES.find((stem) => src.includes(stem));
  return matched ? `/seed-assets/${matched}.webp` : src;
}

function omitUndefined<T extends Record<string, unknown>>(obj: T): T {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== undefined)
  ) as T;
}

export interface SeedResult {
  seededCollections: string[];
  skippedCollections: string[];
  failedCollections: Array<{ name: string; error: string }>;
  totalInserted: number;
}

export async function seedDefaultStorefrontData(): Promise<SeedResult> {
  const result: SeedResult = {
    seededCollections: [],
    skippedCollections: [],
    failedCollections: [],
    totalInserted: 0,
  };

  if (!isFirebaseConfigured) {
    return result;
  }

  const db = getFirebaseDb();
  const now = new Date().toISOString();

  const tasks: Array<{
    collectionName: string;
    label: string;
    records: Array<{ id: string; data: Record<string, unknown> }>;
  }> = [
    {
      collectionName: COLLECTIONS.CATEGORIES,
      label: 'Categories',
      records: FALLBACK_CATEGORIES.map((item) => ({
        id: item.id,
        data: omitUndefined({
          name: item.name,
          slug: item.slug,
          description: item.description,
          imageUrl: toStableSeedUrl(item.imageUrl),
          isPopular: item.isPopular ?? true,
          createdAt: item.createdAt || now,
          updatedAt: now,
        }),
      })),
    },
    {
      collectionName: COLLECTIONS.COLORS,
      label: 'Paper Colors',
      records: FALLBACK_COLORS.map((item) => ({
        id: item.id,
        data: omitUndefined({
          name: item.name,
          hexCode: item.hexCode,
          imageUrl: toStableSeedUrl(item.imageUrl),
          isAvailable: item.isAvailable,
          createdAt: item.createdAt || now,
          updatedAt: now,
        }),
      })),
    },
    {
      collectionName: COLLECTIONS.CUSTOM_ITEMS,
      label: 'Custom Bouquet Items',
      records: FALLBACK_CUSTOM_ITEMS.map((item) => ({
        id: item.id,
        data: omitUndefined({
          type: item.type,
          name: item.name,
          price: item.price,
          imageUrl: toStableSeedUrl(item.imageUrl) ?? '',
          zIndex: item.zIndex,
          isAvailable: item.isAvailable,
          createdAt: item.createdAt || now,
          updatedAt: now,
        }),
      })),
    },
    {
      collectionName: COLLECTIONS.PRODUCTS,
      label: 'Products',
      records: FALLBACK_PRODUCTS.map((item) => ({
        id: item.id,
        data: omitUndefined({
          name: item.name,
          slug: item.slug,
          price: item.price,
          description: item.description,
          images: item.images.map((img) => toStableSeedUrl(img) ?? img),
          categoryId: item.categoryId,
          availableColorIds: item.availableColorIds,
          additionalOptionIds: item.additionalOptionIds,
          isFeatured: Boolean(item.isFeatured),
          stock: item.stock,
          createdAt: item.createdAt || now,
          updatedAt: now,
        }),
      })),
    },
    {
      collectionName: COLLECTIONS.SLIDERS,
      label: 'Shop Sliders',
      records: FALLBACK_SLIDERS.map((item) => ({
        id: item.id,
        data: omitUndefined({
          title: item.title,
          subtitle: item.subtitle,
          imageUrl: toStableSeedUrl(item.imageUrl) ?? '',
          ctaLabel: item.ctaLabel,
          ctaLink: item.ctaLink,
          order: item.order,
          isActive: item.isActive,
          createdAt: item.createdAt || now,
          updatedAt: now,
        }),
      })),
    },
    {
      collectionName: COLLECTIONS.BLOGS,
      label: 'Blogs',
      records: FALLBACK_BLOGS.map((item) => ({
        id: item.id,
        data: omitUndefined({
          title: item.title,
          slug: item.slug,
          excerpt: item.excerpt,
          content: item.content,
          imageUrl: toStableSeedUrl(item.imageUrl) ?? '',
          author: item.author,
          tags: item.tags,
          isPublished: item.isPublished,
          createdAt: item.createdAt || now,
          updatedAt: now,
        }),
      })),
    },
    {
      collectionName: COLLECTIONS.TESTIMONIALS,
      label: 'Testimonials',
      records: LANDING_TESTIMONIALS.map((item, idx) => ({
        id: item.id,
        data: omitUndefined({
          quote: item.quote,
          author: item.author,
          role: item.role,
          variant: item.variant,
          tiltDeg: item.tiltDeg,
          order: idx + 1,
          isActive: true,
          createdAt: now,
          updatedAt: now,
        }),
      })),
    },
  ];

  await Promise.allSettled(
    tasks.map(async (task) => {
      try {
        const snap = await getDocs(collection(db, task.collectionName));
        if (!snap.empty) {
          result.skippedCollections.push(task.label);
          return;
        }
        await Promise.all(
          task.records.map((rec) =>
            setDoc(doc(db, task.collectionName, rec.id), rec.data)
          )
        );
        result.seededCollections.push(task.label);
        result.totalInserted += task.records.length;
      } catch (error) {
        result.failedCollections.push({
          name: task.label,
          error: error instanceof Error ? error.message : 'Write rejected',
        });
      }
    })
  );

  if (result.totalInserted > 0) {
    triggerStorefrontRevalidate();
  }

  return result;
}
