import { unstable_cache } from 'next/cache';
import { cache } from 'react';
import { isFirebaseConfigured } from '@/config/firebase';
import { BlogController } from '@/controllers/Blog.controller';
import { CategoryController } from '@/controllers/Category.controller';
import { ColorController } from '@/controllers/Color.controller';
import { CustomBouquetController } from '@/controllers/CustomBouquet.controller';
import { ProductController } from '@/controllers/Product.controller';
import { SliderController } from '@/controllers/Slider.controller';
import { TestimonialController } from '@/controllers/Testimonial.controller';
import {
  FALLBACK_BLOGS,
  FALLBACK_CATEGORIES,
  FALLBACK_COLORS,
  FALLBACK_CUSTOM_ITEMS,
  FALLBACK_PRODUCTS,
  FALLBACK_SLIDERS,
} from '@/data/fallback';
import { LANDING_TESTIMONIALS } from '@/data/testimonials';
import type {
  Blog,
  Category,
  CustomItem,
  PaperColor,
  Product,
  Slider,
  Testimonial,
} from '@/models';

const STOREFRONT_REVALIDATE_SECONDS = 60;
const FIRESTORE_TIMEOUT_MS = 2500;

async function withTimeout<T>(promise: Promise<T>, fallback: T): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<T>((resolve) => {
        timer = setTimeout(() => resolve(fallback), FIRESTORE_TIMEOUT_MS);
      }),
    ]);
  } catch {
    return fallback;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

const fetchCategoriesCached = unstable_cache(
  async (): Promise<Category[]> => {
    if (!isFirebaseConfigured) return FALLBACK_CATEGORIES;
    const res = await withTimeout(CategoryController.listCategories(), {
      success: false,
    });
    return res.success && res.data?.length ? res.data : FALLBACK_CATEGORIES;
  },
  ['storefront-categories'],
  { revalidate: STOREFRONT_REVALIDATE_SECONDS }
);

const fetchProductsCached = unstable_cache(
  async (): Promise<Product[]> => {
    if (!isFirebaseConfigured) return FALLBACK_PRODUCTS;
    const res = await withTimeout(ProductController.listProducts(), {
      success: false,
    });
    return res.success && res.data?.length ? res.data : FALLBACK_PRODUCTS;
  },
  ['storefront-products'],
  { revalidate: STOREFRONT_REVALIDATE_SECONDS }
);

const fetchBlogsCached = unstable_cache(
  async (): Promise<Blog[]> => {
    if (!isFirebaseConfigured) return FALLBACK_BLOGS;
    const res = await withTimeout(BlogController.listBlogs(true), {
      success: false,
    });
    return res.success && res.data?.length ? res.data : FALLBACK_BLOGS;
  },
  ['storefront-blogs'],
  { revalidate: STOREFRONT_REVALIDATE_SECONDS }
);

const fetchSlidersCached = unstable_cache(
  async (): Promise<Slider[]> => {
    if (!isFirebaseConfigured) return FALLBACK_SLIDERS;
    const res = await withTimeout(SliderController.listActiveSliders(), {
      success: false,
    });
    return res.success && res.data?.length ? res.data : FALLBACK_SLIDERS;
  },
  ['storefront-sliders'],
  { revalidate: STOREFRONT_REVALIDATE_SECONDS }
);

const fetchColorsCached = unstable_cache(
  async (): Promise<PaperColor[]> => {
    if (!isFirebaseConfigured) return FALLBACK_COLORS;
    const res = await withTimeout(ColorController.listColors(), {
      success: false,
    });
    return res.success && res.data?.length
      ? res.data.filter((c) => c.isAvailable)
      : FALLBACK_COLORS;
  },
  ['storefront-colors'],
  { revalidate: STOREFRONT_REVALIDATE_SECONDS }
);

const fetchCustomItemsCached = unstable_cache(
  async (): Promise<CustomItem[]> => {
    if (!isFirebaseConfigured) return FALLBACK_CUSTOM_ITEMS;
    const res = await withTimeout(
      CustomBouquetController.listAllCustomItems(),
      { success: false }
    );
    return res.success && res.data?.length ? res.data : FALLBACK_CUSTOM_ITEMS;
  },
  ['storefront-custom-items'],
  { revalidate: STOREFRONT_REVALIDATE_SECONDS }
);

const FALLBACK_TESTIMONIALS_LIST: Testimonial[] = LANDING_TESTIMONIALS.map(
  (item, idx) => ({
    ...item,
    order: idx + 1,
    isActive: true,
    createdAt: '',
    updatedAt: '',
  })
);

const fetchTestimonialsCached = unstable_cache(
  async (): Promise<Testimonial[]> => {
    if (!isFirebaseConfigured) return FALLBACK_TESTIMONIALS_LIST;
    const res = await withTimeout(TestimonialController.listTestimonials(true), {
      success: false,
    });
    return res.success && res.data?.length
      ? res.data
      : FALLBACK_TESTIMONIALS_LIST;
  },
  ['storefront-testimonials'],
  { revalidate: STOREFRONT_REVALIDATE_SECONDS }
);

export const getStorefrontLandingData = cache(async () => {
  const [categories, products, blogs, testimonials] = await Promise.all([
    fetchCategoriesCached(),
    fetchProductsCached(),
    fetchBlogsCached(),
    fetchTestimonialsCached(),
  ]);

  const featured = products.filter((p) => p.isFeatured);
  const popularProducts = (featured.length ? featured : products).slice(0, 3);

  return {
    categories,
    popularProducts,
    blogs,
    testimonials,
  };
});

export const getStorefrontShopData = cache(async () => {
  const [products, categories, sliders] = await Promise.all([
    fetchProductsCached(),
    fetchCategoriesCached(),
    fetchSlidersCached(),
  ]);

  return { products, categories, sliders };
});

export const getStorefrontBlogListData = cache(async () => {
  const [blogs, sliders] = await Promise.all([
    fetchBlogsCached(),
    fetchSlidersCached(),
  ]);

  return { blogs, sliders };
});

export const getStorefrontCustomBouquetItems = cache(async () => {
  return fetchCustomItemsCached();
});

export const getStorefrontProductDetail = cache(async (id: string) => {
  const [products, categories, colors, customItems] = await Promise.all([
    fetchProductsCached(),
    fetchCategoriesCached(),
    fetchColorsCached(),
    fetchCustomItemsCached(),
  ]);

  const categoryNameById = Object.fromEntries(
    categories.map((cat) => [cat.id, cat.name])
  );

  const pickRelatedProducts = (current: Product): Product[] => {
    const others = products.filter((p) => p.id !== current.id);
    const sameCategory = others.filter((p) => p.categoryId === current.categoryId);
    const otherCategories = others.filter(
      (p) => p.categoryId !== current.categoryId
    );
    return [...sameCategory, ...otherCategories].slice(0, 3);
  };

  let product = products.find((p) => p.id === id || p.slug === id);

  if (!product && isFirebaseConfigured) {
    const directRes = await withTimeout(ProductController.getProductDetail(id), {
      success: false,
    });
    if (directRes.success && directRes.data) {
      const resolvedProduct = directRes.data.product;
      return {
        product: resolvedProduct,
        categoryName:
          categoryNameById[resolvedProduct.categoryId] ?? 'Fresh Flower',
        colors: directRes.data.availableColors.length
          ? directRes.data.availableColors
          : FALLBACK_COLORS,
        additionals: directRes.data.additionalOptions.length
          ? directRes.data.additionalOptions
          : FALLBACK_CUSTOM_ITEMS.filter((i) => i.type === 'additional'),
        relatedProducts: pickRelatedProducts(resolvedProduct),
        categoryNameById,
      };
    }
  }

  product = product ?? FALLBACK_PRODUCTS[0];

  const matchedColors = colors.filter((c) =>
    product.availableColorIds.includes(c.id)
  );
  const allAdditionals = customItems.filter((i) => i.type === 'additional');
  const matchedAdditionals = allAdditionals.filter((i) =>
    product.additionalOptionIds.includes(i.id)
  );

  return {
    product,
    categoryName: categoryNameById[product.categoryId] ?? 'Fresh Flower',
    colors: matchedColors.length ? matchedColors : FALLBACK_COLORS,
    additionals: matchedAdditionals.length
      ? matchedAdditionals
      : allAdditionals.length
        ? allAdditionals
        : FALLBACK_CUSTOM_ITEMS.filter((i) => i.type === 'additional'),
    relatedProducts: pickRelatedProducts(product),
    categoryNameById,
  };
});

export const getStorefrontBlogDetail = cache(async (slug: string) => {
  const blogs = await fetchBlogsCached();

  let article = blogs.find((b) => b.slug === slug || b.id === slug);

  if (!article && isFirebaseConfigured) {
    const directRes = await withTimeout(BlogController.getBlogDetail(slug), {
      success: false,
    });
    if (directRes.success && directRes.data) {
      return directRes.data;
    }
  }

  article = article ?? FALLBACK_BLOGS[0];
  const relatedArticles = blogs
    .filter((b) => b.id !== article.id)
    .slice(0, 3);

  return { article, relatedArticles };
});
