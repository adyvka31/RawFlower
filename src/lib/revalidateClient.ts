import { getCurrentUserIdToken } from '@/config/firebase';

export function triggerStorefrontRevalidate(): void {
  if (typeof window === 'undefined') return;
  void getCurrentUserIdToken()
    .then((token) => {
      if (!token) return;
      return fetch('/api/revalidate', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
    })
    .catch(() => {
      // Non-blocking background cache purge
    });
}
