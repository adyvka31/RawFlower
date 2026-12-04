import { NextResponse } from 'next/server';
import { STORAGE_PATHS } from '@/config/collections';
import {
  getCloudinaryServerCredentials,
  signCloudinaryParams,
} from '@/lib/cloudinary-server';
import {
  verifyFirebaseAdminUser,
  verifyFirebaseIdToken,
} from '@/lib/firebase-server-auth';

const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB

const ADMIN_ALLOWED_FOLDERS = new Set<string>([
  STORAGE_PATHS.PRODUCTS,
  STORAGE_PATHS.CATEGORIES,
  STORAGE_PATHS.COLORS,
  STORAGE_PATHS.BLOGS,
  STORAGE_PATHS.SLIDERS,
  STORAGE_PATHS.CUSTOM_ITEMS,
]);

interface CloudinaryUploadApiResponse {
  secure_url?: string;
  public_id?: string;
  error?: { message?: string };
}

/**
 * Inspects file magic bytes to verify genuine raster image headers (JPEG, PNG, GIF, WebP).
 * Rejects spoofed MIME types and active-content formats like SVG (`image/svg+xml`).
 */
function hasValidRasterImageSignature(bytes: Uint8Array): boolean {
  if (bytes.length < 12) return false;

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return true;
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return true;
  }

  // GIF87a / GIF89a: 47 49 46 38 (37|39) 61
  if (
    bytes[0] === 0x47 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x38 &&
    (bytes[4] === 0x37 || bytes[4] === 0x39) &&
    bytes[5] === 0x61
  ) {
    return true;
  }

  // WebP: RIFF....WEBP
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return true;
  }

  return false;
}

export async function POST(request: Request) {
  const user = await verifyFirebaseIdToken(request);
  if (!user) {
    return NextResponse.json(
      { success: false, error: 'Authentication required to upload files.' },
      { status: 401 }
    );
  }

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
    const rawFolder = String(incoming.get('folder') ?? '').trim();
    const safeFolder = rawFolder.replace(/[^a-zA-Z0-9/_-]/g, '');

    if (!safeFolder || safeFolder.includes('..')) {
      return NextResponse.json(
        { success: false, error: 'Invalid upload destination.' },
        { status: 400 }
      );
    }

    const expectedCustomerProofFolder = `${STORAGE_PATHS.PAYMENT_PROOFS}/${user.uid}`;
    if (safeFolder !== expectedCustomerProofFolder) {
      if (!ADMIN_ALLOWED_FOLDERS.has(safeFolder)) {
        return NextResponse.json(
          { success: false, error: 'Unauthorized upload folder.' },
          { status: 403 }
        );
      }
      const adminUser = await verifyFirebaseAdminUser(request);
      if (!adminUser) {
        return NextResponse.json(
          { success: false, error: 'Admin permission required for this folder.' },
          { status: 403 }
        );
      }
    }

    if (!(file instanceof File)) {
      return NextResponse.json(
        { success: false, error: 'Image file is required.' },
        { status: 400 }
      );
    }
    if (
      !file.type.startsWith('image/') ||
      file.type.toLowerCase() === 'image/svg+xml'
    ) {
      return NextResponse.json(
        {
          success: false,
          error: 'Only raster image files (JPG, PNG, WebP, GIF) are allowed.',
        },
        { status: 400 }
      );
    }
    if (file.size === 0 || file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { success: false, error: 'Image size must be between 1 B and 4 MB.' },
        { status: 400 }
      );
    }

    const headBuffer = new Uint8Array(await file.slice(0, 16).arrayBuffer());
    if (!hasValidRasterImageSignature(headBuffer)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid or corrupted image signature.',
        },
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
