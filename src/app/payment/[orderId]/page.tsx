import { buildMetadata } from '@/config/seo';
import { RoutePlaceholder } from '@/views/components/RoutePlaceholder';

export const metadata = buildMetadata({
  title: 'Pembayaran Pesanan',
  path: '/payment',
  noIndex: true,
});

export default async function PaymentPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;

  return (
    <RoutePlaceholder
      title={`Payment: ${orderId}`}
      route={`/payment/${orderId}`}
      flowchart="Storefront (Flowchart 1)"
      description="Payment instruction and confirmation step before order tracking."
      sections={[
        'Payment Instructions & Proof Upload',
        'Confirm Payment via CheckoutController.confirmPayment()',
        'Proceeds to /orders/[orderId]',
      ]}
    />
  );
}
