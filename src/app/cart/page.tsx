import { buildMetadata } from '@/config/seo';
import { CartPageView } from '@/views/checkout/CartPageView';

export const metadata = buildMetadata({
  title: 'Keranjang Belanja',
  path: '/cart',
  noIndex: true,
});

export default function CartPage() {
  return <CartPageView />;
}
