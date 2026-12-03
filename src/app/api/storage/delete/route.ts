import { NextResponse } from 'next/server';
import {
  getCloudinaryServerCredentials,
  signCloudinaryParams,
} from '@/lib/cloudinary-server';

interface DeletePayload {
  publicId?: string;
}

export async function POST(request: Request) {
  const creds = getCloudinaryServerCredentials();

  if (!creds) {
    return NextResponse.json({
      success: true,
      skipped: true,
      message: 'Cloudinary server credentials not configured; skipped remote delete.',
    });
  }

  const body = (await request.json()) as DeletePayload;
  const publicId = body.publicId?.trim();
  if (!publicId) {
    return NextResponse.json(
      { success: false, error: 'Missing publicId.' },
      { status: 400 }
    );
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const signature = signCloudinaryParams(
    { public_id: publicId, timestamp },
    creds.apiSecret
  );

  const formData = new URLSearchParams({
    public_id: publicId,
    timestamp: String(timestamp),
    api_key: creds.apiKey,
    signature,
  });

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${creds.cloudName}/image/destroy`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: formData.toString(),
    }
  );

  const result = await res.json();
  if (!res.ok) {
    return NextResponse.json({ success: false, result }, { status: res.status });
  }

  return NextResponse.json({ success: true, result });
}
