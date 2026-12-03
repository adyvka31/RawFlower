import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from 'firebase/storage';
import { getFirebaseStorage } from '@/config/firebase';

/**
 * Uploads a File to Firebase Storage under the given folder path and returns its download URL.
 */
export async function uploadFile(folder: string, file: File): Promise<string> {
  const storage = getFirebaseStorage();
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const objectPath = `${folder}/${Date.now()}-${safeName}`;
  const storageRef = ref(storage, objectPath);

  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
}

/**
 * Deletes an object from Firebase Storage using its download URL or storage path.
 */
export async function deleteFileByUrl(url: string): Promise<void> {
  if (!url) return;
  const storage = getFirebaseStorage();
  const storageRef = ref(storage, url);
  await deleteObject(storageRef);
}
