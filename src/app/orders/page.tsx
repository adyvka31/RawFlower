import { buildMetadata } from '@/config/seo';
import { OrderHistoryView } from '@/views/orders/OrderHistoryView';

export const metadata = buildMetadata({
  title: 'Riwayat Pesanan Saya',
  path: '/orders',
  noIndex: true,
});

export default function OrdersHistoryPage() {
  return <OrderHistoryView />;
}
