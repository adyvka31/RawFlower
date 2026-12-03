import { buildMetadata } from '@/config/seo';
import { PaymentView } from '@/views/orders/PaymentView';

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
  return <PaymentView orderId={orderId} />;
}
