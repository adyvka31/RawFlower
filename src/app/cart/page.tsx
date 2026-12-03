import { buildMetadata } from '@/config/seo';
import { RoutePlaceholder } from '@/views/components/RoutePlaceholder';

export const metadata = buildMetadata({
  title: 'Keranjang Belanja',
  path: '/cart',
  noIndex: true,
});

export default function CartPage() {
  return (
    <RoutePlaceholder
      title="Cart Page"
      route="/cart"
      flowchart="Storefront (Flowchart 1)"
      description="Shopping cart showing standard bouquets and custom-built bouquets."
      sections={[
        'Product Table List (Product, Price, Quantity, Total)',
        'Remove Item action',
        'Checkout CTA -> /checkout',
      ]}
    />
  );
}
