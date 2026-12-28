/**
 * Pure validation helpers (no React imports, unit-tested in tests/).
 */

/** Removes everything except digits. */
export function onlyDigits(value: string): string {
  return value.replace(/\D/g, '');
}

export interface PhoneRule {
  minDigits: number;
  maxDigits: number;
}

/** Returns an error message, or null when the national number is valid. */
export function validatePhone(nationalNumber: string, rule: PhoneRule): string | null {
  const digits = onlyDigits(nationalNumber);
  if (digits.length === 0) return 'Please enter your phone number.';
  if (digits.length < rule.minDigits) return 'This phone number is too short.';
  if (digits.length > rule.maxDigits) return 'This phone number is too long.';
  return null;
}

/**
 * "+1" + "2025550123" -> "+1 2025550123".
 * With a pattern such as "202 555 0123" the digits are grouped the same way,
 * as Telegram shows numbers: "+1 202 555 0123". Extra digits join the last group.
 */
export function formatFullPhone(dialCode: string, nationalNumber: string, pattern?: string): string {
  return `${dialCode} ${pattern ? groupDigits(nationalNumber, pattern) : onlyDigits(nationalNumber)}`;
}

/** Groups digits like the pattern, also while typing: "20255" -> "202 55". */
export function groupDigits(value: string, pattern: string): string {
  const digits = onlyDigits(value);
  const sizes = pattern.split(' ').map((g) => onlyDigits(g).length).filter((n) => n > 0);
  const groups: string[] = [];
  let pos = 0;
  sizes.forEach((size, i) => {
    if (pos >= digits.length) return;
    const end = i === sizes.length - 1 ? digits.length : pos + size;
    groups.push(digits.slice(pos, end));
    pos = end;
  });
  if (pos < digits.length) groups.push(digits.slice(pos));
  return groups.join(' ');
}

/** The prototype accepts exactly one fixed demo code. */
export function isValidCode(code: string, expected: string): boolean {
  return code === expected;
}

export const MAX_TITLE_LENGTH = 64;

/** Validates group and channel names. Returns an error message or null. */
export function validateTitle(title: string, kind: 'group' | 'channel'): string | null {
  const trimmed = title.trim();
  if (trimmed.length === 0) return `Please enter a ${kind} name.`;
  if (trimmed.length > MAX_TITLE_LENGTH) return `Name must be ${MAX_TITLE_LENGTH} characters or fewer.`;
  return null;
}

/** Builds a fictional public link slug from a channel title. */
export function slugify(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return slug.length >= 3 ? slug : `channel_${slug || 'new'}`;
}
