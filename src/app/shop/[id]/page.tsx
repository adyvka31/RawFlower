import type { Metadata } from 'next';
import { isFirebaseConfigured } from '@/config/firebase';
import {
  buildBreadcrumbSchema,
  buildMetadata,
  buildProductSchema,
} from '@/config/seo';
import { CategoryController, ProductController } from '@/controllers';
import {
  FALLBACK_CATEGORIES,
  FALLBACK_COLORS,
  FALLBACK_CUSTOM_ITEMS,
  FALLBACK_PRODUCTS,
} from '@/data/fallback';
import { JsonLd } from '@/views/components/JsonLd';
import { ProductDetailView } from '@/views/shop/ProductDetailView';

export const revalidate = 60;

async function resolveProductDetail(id: string) {
  if (isFirebaseConfigured) {
    try {
      const [detailRes, catRes] = await Promise.all([
        ProductController.getProductDetail(id),
        CategoryController.listCategories(),
      ]);

      if (detailRes.success && detailRes.data) {
        const categories =
          catRes.success && catRes.data ? catRes.data : FALLBACK_CATEGORIES;
        const cat = categories.find(
          (c) => c.id === detailRes.data!.product.categoryId
        );
        return {
          product: detailRes.data.product,
          categoryName: cat?.name ?? 'Fresh Flower',
          colors: detailRes.data.availableColors.length
            ? detailRes.data.availableColors
            : FALLBACK_COLORS,
          additionals: detailRes.data.additionalOptions.length
            ? detailRes.data.additionalOptions
            : FALLBACK_CUSTOM_ITEMS.filter((i) => i.type === 'additional'),
        };
      }
    } catch {
      // Fallback to showcase catalog
    }
  }

  const product =
    FALLBACK_PRODUCTS.find((p) => p.id === id || p.slug === id) ??
    FALLBACK_PRODUCTS[0];
  const cat = FALLBACK_CATEGORIES.find((c) => c.id === product.categoryId);

  return {
    product,
    categoryName: cat?.name ?? 'Fresh Flower',
    colors: FALLBACK_COLORS,
    additionals: FALLBACK_CUSTOM_ITEMS.filter((i) => i.type === 'additional'),
  };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const { product } = await resolveProductDetail(id);

  return buildMetadata({
    title: product.name,
    description: product.description,
    path: `/shop/${id}`,
    image: product.images[0],
    imageAlt: product.name,
  });
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { product, categoryName, colors, additionals } =
    await resolveProductDetail(id);

  return (
    <>
      <JsonLd
        data={[
          buildBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Shop', path: '/shop' },
            { name: product.name, path: `/shop/${id}` },
          ]),
          buildProductSchema({
            id: product.id,
            name: product.name,
            description: product.description,
            price: product.price,
            images: product.images,
            inStock: product.stock > 0,
          }),
        ]}
      />
      <ProductDetailView
        product={product}
        categoryName={categoryName}
        colors={colors}
        additionals={additionals}
      />
    </>
  );
}
