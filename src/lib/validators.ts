export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isNonEmpty(value: string | undefined | null): boolean {
  return typeof value === 'string' && value.trim().length > 0;
}

export function isPositiveNumber(value: number | undefined | null): boolean {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}
