/**
 * Formats a numeric price as Indonesian Rupiah (Rp).
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Formats a Firestore Timestamp, Date, ISO string, or epoch ms into a readable date string.
 */
export function formatDate(
  value: Date | string | number | { toDate: () => Date } | null | undefined
): string {
  if (!value) return '-';
  const date =
    typeof value === 'object' && 'toDate' in value
      ? value.toDate()
      : new Date(value);

  if (Number.isNaN(date.getTime())) return '-';

  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

/**
 * Converts text into a URL-safe lowercase slug.
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}
