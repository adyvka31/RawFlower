import { notFound } from 'next/navigation';
import type { CustomItemType } from '@/models';
import { AdminCustomItemsView } from '@/views/admin/AdminCustomItemsView';

const VALID_TYPES: CustomItemType[] = ['paper', 'flower', 'bow', 'additional'];

export default async function AdminCustomProductTypePage({
  params,
}: {
  params: Promise<{ type: string }>;
}) {
  const { type } = await params;
  if (!VALID_TYPES.includes(type as CustomItemType)) {
    notFound();
  }

  return <AdminCustomItemsView type={type as CustomItemType} />;
}
