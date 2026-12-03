import type { Metadata } from 'next';
import { isFirebaseConfigured } from '@/config/firebase';
import {
  buildBreadcrumbSchema,
  buildMetadata,
  buildProductSchema,
} from '@/config/seo';
import { ProductController } from '@/controllers';
import { JsonLd } from '@/views/components/JsonLd';
import { RoutePlaceholder } from '@/views/components/RoutePlaceholder';

async function loadProduct(id: string) {
  if (!isFirebaseConfigured) return null;
  const res = await ProductController.getProductDetail(id);
  return res.success && res.data ? res.data.product : null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = await loadProduct(id);

  return buildMetadata({
    title: product ? product.name : `Detail Produk Buket`,
    description:
      product?.description ??
      'Lihat detail buket bunga Raw Flower lengkap dengan pilihan warna kertas pembungkus dan aksesori tambahan.',
    path: `/shop/${id}`,
    image: product?.images[0],
    imageAlt: product?.name,
  });
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await loadProduct(id);

  return (
    <>
      <JsonLd
        data={[
          buildBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Shop', path: '/shop' },
            { name: product?.name ?? 'Detail Product', path: `/shop/${id}` },
          ]),
          ...(product
            ? [
                buildProductSchema({
                  id: product.id,
                  name: product.name,
                  description: product.description,
                  price: product.price,
                  images: product.images,
                  inStock: product.stock > 0,
                }),
              ]
            : []),
        ]}
      />
      <RoutePlaceholder
        title={`Detail Product: ${product?.name ?? id}`}
        route={`/shop/${id}`}
        flowchart="Storefront (Flowchart 1)"
        description="Detailed bouquet page with wrapping paper color & additional item options."
        sections={[
          'Product Picture, Name, Price, and Description',
          'Product Option: Paper Color selector',
          'Product Option: Additional item selector',
          'Add to Cart (Registered User -> /cart)',
        ]}
      />
    </>
  );
}
