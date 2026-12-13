const DECIMAL_PATTERN = /^\d+(?:\.\d+)?$/;

export function isPositiveDecimal(value: unknown): value is string {
  if (typeof value !== 'string' || !DECIMAL_PATTERN.test(value)) return false;
  const number = Number(value);
  return Number.isFinite(number) && number > 0;
}

export function isNonNegativeDecimal(value: unknown): value is string {
  if (typeof value !== 'string' || !DECIMAL_PATTERN.test(value)) return false;
  const number = Number(value);
  return Number.isFinite(number) && number >= 0;
}
