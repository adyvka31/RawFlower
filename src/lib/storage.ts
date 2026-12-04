import {
  assertCloudinaryConfigured,
  cloudinaryConfig,
} from '@/config/cloudinary';
import { getCurrentUserIdToken } from '@/config/firebase';

const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
]);

interface CloudinaryUploadResponse {
  secure_url?: string;
  url?: string;
  error?: { message?: string } | string;
}

/**
 * Uploads an image File to Cloudinary under `rawflower/<folder>`.
 * Enforces raster MIME allowlist and size limit, and prefers authenticated
 * `/api/storage/upload` or configured unsigned preset.
 */
export async function uploadFile(folder: string, file: File): Promise<string> {
  assertCloudinaryConfigured();

  const normalizedType = file.type.toLowerCase();
  if (!normalizedType.startsWith('image/') || !ALLOWED_MIME_TYPES.has(normalizedType)) {
    throw new Error(
      'Hanya gambar raster (JPG, PNG, WebP, GIF, AVIF) yang diperbolehkan.'
    );
  }
  if (file.size === 0 || file.size > MAX_UPLOAD_BYTES) {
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

  const idToken = await getCurrentUserIdToken();
  if (!idToken) {
    throw new Error('Silakan masuk terlebih dahulu sebelum mengunggah gambar.');
  }

  formData.append('folder', folder);
  const response = await fetch('/api/storage/upload', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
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
