import { buildMetadata } from '@/config/seo';
import { CheckoutView } from '@/views/checkout/CheckoutView';

export const metadata = buildMetadata({
  title: 'Checkout Pesanan',
  path: '/checkout',
  noIndex: true,
});

export default function CheckoutPage() {
  return <CheckoutView />;
}
