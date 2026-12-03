export const cloudinaryConfig = {
  cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ?? '',
  uploadPreset: process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET ?? '',
} as const;

export const isCloudinaryConfigured: boolean = Boolean(
  cloudinaryConfig.cloudName && cloudinaryConfig.uploadPreset
);

export function assertCloudinaryConfigured(): void {
  if (!isCloudinaryConfigured) {
    throw new Error(
      'Cloudinary is not configured. Add NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET to .env.local.'
    );
  }
}
