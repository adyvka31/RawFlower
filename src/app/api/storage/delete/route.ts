import crypto from 'crypto';
import { NextResponse } from 'next/server';

interface DeletePayload {
  publicId?: string;
}

export async function POST(request: Request) {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  // Optional server-side deletion: skip cleanly if API key/secret are not set.
  if (!cloudName || !apiKey || !apiSecret) {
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
  const signatureBase = `public_id=${publicId}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto
    .createHash('sha1')
    .update(signatureBase)
    .digest('hex');

  const formData = new URLSearchParams({
    public_id: publicId,
    timestamp: String(timestamp),
    api_key: apiKey,
    signature,
  });

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`,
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
