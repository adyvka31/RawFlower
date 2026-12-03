import { buildMetadata } from '@/config/seo';
import { OrderStatusView } from '@/views/orders/OrderStatusView';

export const metadata = buildMetadata({
  title: 'Status Pesanan',
  path: '/orders',
  noIndex: true,
});

export default async function OrderStatusPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  return <OrderStatusView orderId={orderId} />;
}
