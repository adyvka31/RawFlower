import {
  assertCloudinaryConfigured,
  cloudinaryConfig,
} from '@/config/cloudinary';

const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB

interface CloudinaryUploadResponse {
  secure_url?: string;
  url?: string;
  error?: { message?: string } | string;
}

/**
 * Uploads an image File to Cloudinary under `rawflower/<folder>`.
 * Uses direct unsigned upload when `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` is set,
 * otherwise uses our signed Next.js server endpoint `/api/storage/upload`.
 */
export async function uploadFile(folder: string, file: File): Promise<string> {
  assertCloudinaryConfigured();

  if (!file.type.startsWith('image/')) {
    throw new Error('Only image files are allowed.');
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error('Image size must be 4 MB or smaller.');
  }

  const formData = new FormData();
  formData.append('file', file);

  if (cloudinaryConfig.uploadPreset) {
    formData.append('upload_preset', cloudinaryConfig.uploadPreset);
    formData.append('folder', `rawflower/${folder}`);

    const endpoint = `https://api.cloudinary.com/v1_1/${cloudinaryConfig.cloudName}/image/upload`;
    const response = await fetch(endpoint, { method: 'POST', body: formData });
    const payload = (await response.json()) as CloudinaryUploadResponse;
    const errMsg =
      typeof payload.error === 'string'
        ? payload.error
        : payload.error?.message;

    if (!response.ok || !payload.secure_url) {
      throw new Error(errMsg ?? 'Failed to upload image to Cloudinary.');
    }
    return payload.secure_url;
  }

  formData.append('folder', folder);
  const response = await fetch('/api/storage/upload', {
    method: 'POST',
    body: formData,
  });

  const payload = (await response.json()) as CloudinaryUploadResponse;
  const errMsg =
    typeof payload.error === 'string'
      ? payload.error
      : payload.error?.message;

  const uploadedUrl = payload.url ?? payload.secure_url;
  if (!response.ok || !uploadedUrl) {
    throw new Error(errMsg ?? 'Failed to upload image via signed storage endpoint.');
  }

  return uploadedUrl;
}

/**
 * Extracts Cloudinary public_id from a `res.cloudinary.com` delivery URL.
 */
export function extractCloudinaryPublicId(url: string): string | null {
  if (!url.includes('res.cloudinary.com')) return null;
  const match = url.match(/\/upload\/(?:v\d+\/)?(.+)\.[a-zA-Z0-9]+$/);
  return match ? match[1] : null;
}

/**
 * Requests server-side deletion of a Cloudinary asset.
 */
export async function deleteFileByUrl(url: string): Promise<void> {
  if (!url) return;
  const publicId = extractCloudinaryPublicId(url);
  if (!publicId) return;

  await fetch('/api/storage/delete', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ publicId }),
  });
}

/**
 * Injects Cloudinary automatic format (`f_auto`) and quality (`q_auto`) transforms
 * for lightweight AVIF/WebP delivery.
 */
export function getOptimizedImageUrl(
  url: string,
  options?: { width?: number }
): string {
  if (!url.includes('res.cloudinary.com') || !url.includes('/upload/')) {
    return url;
  }

  const transforms = ['f_auto', 'q_auto'];
  if (options?.width) {
    transforms.push(`w_${options.width}`, 'c_limit');
  }

  return url.replace('/upload/', `/upload/${transforms.join(',')}/`);
}
