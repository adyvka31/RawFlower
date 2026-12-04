import { NextResponse } from 'next/server';
import {
  getCloudinaryServerCredentials,
  signCloudinaryParams,
} from '@/lib/cloudinary-server';

const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB

interface CloudinaryUploadApiResponse {
  secure_url?: string;
  public_id?: string;
  error?: { message?: string };
}

export async function POST(request: Request) {
  const creds = getCloudinaryServerCredentials();
  if (!creds) {
    return NextResponse.json(
      {
        success: false,
        error:
          'Cloudinary server credentials are missing. Check .env.local configuration.',
      },
      { status: 500 }
    );
  }

  try {
    const incoming = await request.formData();
    const file = incoming.get('file');
    const rawFolder = String(incoming.get('folder') ?? 'general').trim();
    const safeFolder = rawFolder.replace(/[^a-zA-Z0-9/_-]/g, '') || 'general';

    if (!(file instanceof File)) {
      return NextResponse.json(
        { success: false, error: 'Image file is required.' },
        { status: 400 }
      );
    }
    if (!file.type.startsWith('image/')) {
      return NextResponse.json(
        { success: false, error: 'Only image files are allowed.' },
        { status: 400 }
      );
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { success: false, error: 'Image size must be 4 MB or smaller.' },
        { status: 400 }
      );
    }

    const timestamp = Math.floor(Date.now() / 1000);
    const folder = `rawflower/${safeFolder}`;
    const signature = signCloudinaryParams({ folder, timestamp }, creds.apiSecret);

    const outbound = new FormData();
    outbound.append('file', file);
    outbound.append('api_key', creds.apiKey);
    outbound.append('timestamp', String(timestamp));
    outbound.append('folder', folder);
    outbound.append('signature', signature);

    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${creds.cloudName}/image/upload`,
      { method: 'POST', body: outbound }
    );

    const data = (await res.json()) as CloudinaryUploadApiResponse;
    if (!res.ok || !data.secure_url) {
      return NextResponse.json(
        {
          success: false,
          error: data.error?.message ?? 'Cloudinary upload failed.',
        },
        { status: res.status || 500 }
      );
    }

    return NextResponse.json({
      success: true,
      url: data.secure_url,
      publicId: data.public_id,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Invalid upload request.',
      },
      { status: 400 }
    );
  }
}
