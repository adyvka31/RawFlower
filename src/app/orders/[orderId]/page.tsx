import { buildMetadata } from '@/config/seo';
import { RoutePlaceholder } from '@/views/components/RoutePlaceholder';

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

  return (
    <RoutePlaceholder
      title={`Order Status: ${orderId}`}
      route={`/orders/${orderId}`}
      flowchart="Storefront (Flowchart 1)"
      description="Order progress tracking and itemized order details."
      sections={[
        'Order Status Progress Bar (pending -> paid -> preparing -> shipping -> delivered)',
        'Order Detail & Shipping Summary',
        'Total on Item Breakdown',
      ]}
    />
  );
}
