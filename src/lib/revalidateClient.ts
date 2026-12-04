export function triggerStorefrontRevalidate(): void {
  if (typeof window === 'undefined') return;
  void fetch('/api/revalidate', { method: 'POST' }).catch(() => {
    // Non-blocking background cache purge
  });
}
