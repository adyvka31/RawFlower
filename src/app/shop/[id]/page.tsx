import type { Metadata } from 'next';
import {
  buildBreadcrumbSchema,
  buildMetadata,
  buildProductSchema,
} from '@/config/seo';
import { getStorefrontProductDetail } from '@/services/storefrontCache';
import { JsonLd } from '@/views/components/JsonLd';
import { ProductDetailView } from '@/views/shop/ProductDetailView';

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const { product } = await getStorefrontProductDetail(id);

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
  const {
    product,
    categoryName,
    colors,
    additionals,
    relatedProducts,
    categoryNameById,
  } = await getStorefrontProductDetail(id);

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
        relatedProducts={relatedProducts}
        categoryNameById={categoryNameById}
      />
    </>
  );
}
