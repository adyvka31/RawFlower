import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { verifyFirebaseAdminUser } from '@/lib/firebase-server-auth';

export async function POST(request: Request) {
  const adminUser = await verifyFirebaseAdminUser(request);
  if (!adminUser) {
    return NextResponse.json(
      { revalidated: false, error: 'Admin authentication required.' },
      { status: 401 }
    );
  }

  try {
    revalidatePath('/', 'layout');
    revalidatePath('/');
    revalidatePath('/shop');
    revalidatePath('/blog');
    revalidatePath('/custom-bouquet');
    return NextResponse.json({ revalidated: true });
  } catch {
    return NextResponse.json({ revalidated: false }, { status: 500 });
  }
}
