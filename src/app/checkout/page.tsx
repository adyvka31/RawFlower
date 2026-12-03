import { buildMetadata } from '@/config/seo';
import { RoutePlaceholder } from '@/views/components/RoutePlaceholder';

export const metadata = buildMetadata({
  title: 'Checkout Pesanan',
  path: '/checkout',
  noIndex: true,
});

export default function CheckoutPage() {
  return (
    <RoutePlaceholder
      title="Checkout Detail"
      route="/checkout"
      flowchart="Storefront (Flowchart 1)"
      description="Shipping address, courier selection, payment method, and order summary."
      sections={[
        'Delivery Address Form',
        'Checkout Product & Product Detail summary',
        'Shipping Courier selector',
        'Payment Method selector',
        'Total in All & Submit Checkout -> /payment/[orderId]',
      ]}
    />
  );
}
