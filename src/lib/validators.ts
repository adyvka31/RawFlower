export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  return trimmed.length <= 160 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

export function isNonEmpty(value: string | undefined | null): boolean {
  return typeof value === 'string' && value.trim().length > 0;
}

export function isPositiveNumber(value: number | undefined | null): boolean {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

/**
 * Validates that a URL uses a safe scheme (`https:`, `http:`, or app-relative `/`)
 * to prevent `javascript:`, `data:text/html`, or `vbscript:` injection.
 */
export function isSafeHttpOrRelativeUrl(url: string | undefined | null): boolean {
  if (!isNonEmpty(url)) return false;
  const trimmed = url!.trim();
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function sanitizeText(value: string, maxLength = 1000): string {
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
}
