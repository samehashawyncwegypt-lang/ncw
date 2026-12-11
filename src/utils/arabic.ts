/**
 * Normalize Arabic-Indic (٠-٩) and Eastern Arabic/Persian (۰-۹) digits to Western (0-9).
 */
export function normalizeDigits(input: string): string {
  if (!input) return '';
  return input
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

/**
 * Clean a National ID input: normalize digits and strip spaces/hyphens/punctuation.
 */
export function cleanNationalId(input: string): string {
  return normalizeDigits(input).replace(/[\s\-_]/g, '').trim();
}

/**
 * Validate Egyptian 14-digit National ID.
 */
export function isValidNationalId(nid: string): boolean {
  const cleaned = cleanNationalId(nid);
  return /^\d{14}$/.test(cleaned);
}

/**
 * Extract masked display (**** **** **** XXXX) without ever exposing full NID.
 */
export function maskNationalId(last4: string): string {
  if (!last4 || last4.length < 4) {
    return 'يُستكمل من إدارة الجمعية';
  }
  return `**** **** **** ${last4.slice(-4)}`;
}

/**
 * Deterministic non-reversible hash for matching National ID / PIN locally without storing plaintext NIDs.
 * Uses two independent 32-bit FNV-1a/DJB2 rounds combined into 16 hex chars.
 */
export function hashIdentifier(value: string): string {
  const cleaned = cleanNationalId(value);
  if (!cleaned) return '';
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  const salted = `NCW-5042:${cleaned}`;
  for (let i = 0; i < salted.length; i++) {
    const ch = salted.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 = Math.imul(h2 ^ ch, 0x85ebca6b);
    h2 ^= h2 >>> 13;
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

/**
 * Normalize Arabic text for tolerant search:
 * - removes diacritics (tashkeel) and tatweel
 * - unifies Alef forms (أ إ آ ء -> ا)
 * - unifies Teh Marbuta & Heh (ة -> ه)
 * - unifies Alef Maksura & Yeh (ى -> ي)
 * - collapses extra whitespace
 */
export function normalizeArabic(text: string): string {
  if (!text) return '';
  return normalizeDigits(text)
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآء]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/**
 * Normalize admin activation code: strip spaces, case-insensitive, convert Arabic/Eastern digits.
 */
export function normalizeAdminCode(code: string): string {
  return normalizeDigits(code).replace(/\s+/g, '').toUpperCase();
}

/**
 * Find character index range in original text that matches normalized query (for gold highlight).
 */
export function findArabicHighlightRange(
  original: string,
  query: string
): { start: number; end: number } | null {
  const normQuery = normalizeArabic(query);
  if (!normQuery) return null;

  // Build mapping from normalized char index back to original string index
  const normChars: string[] = [];
  const origIndices: number[] = [];
  let lastWasSpace = true;

  for (let i = 0; i < original.length; i++) {
    const ch = original[i];
    if (/[\u064B-\u065F\u0670\u0640]/.test(ch)) continue;

    let mapped = ch;
    if (/[أإآء]/.test(ch)) mapped = 'ا';
    else if (ch === 'ة') mapped = 'ه';
    else if (ch === 'ى') mapped = 'ي';
    else if (/\s/.test(ch)) {
      if (lastWasSpace) continue;
      mapped = ' ';
    } else {
      mapped = normalizeDigits(ch).toLowerCase();
    }

    lastWasSpace = mapped === ' ';
    normChars.push(mapped);
    origIndices.push(i);
  }

  const normStr = normChars.join('');
  const matchIdx = normStr.indexOf(normQuery);
  if (matchIdx === -1) return null;

  const startOrig = origIndices[matchIdx];
  const endNormIdx = matchIdx + normQuery.length - 1;
  let endOrig = origIndices[endNormIdx] + 1;
  // Extend over any trailing diacritics attached to the last matched character
  while (endOrig < original.length && /[\u064B-\u065F\u0670\u0640]/.test(original[endOrig])) {
    endOrig++;
  }
  return { start: startOrig, end: endOrig };
}

/**
 * Calculate age in years from YYYY-MM-DD birth date string.
 */
export function calculateAge(birthDate: string, refDate = new Date()): number | null {
  if (!birthDate || !/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) return null;
  const [y, m, d] = birthDate.split('-').map(Number);
  if (!y || !m || !d || y < 1920 || y > 2015) return null;
  let age = refDate.getFullYear() - y;
  const monthDiff = refDate.getMonth() + 1 - m;
  if (monthDiff < 0 || (monthDiff === 0 && refDate.getDate() < d)) {
    age--;
  }
  return age;
}

export type AgeBracket = 'الكل' | 'أقل من 30' | '30-40' | '40-50' | '50-60' | '60 فأكثر' | 'غير محدد';

export function getAgeBracket(age: number | null): AgeBracket {
  if (age === null) return 'غير محدد';
  if (age < 30) return 'أقل من 30';
  if (age < 40) return '30-40';
  if (age < 50) return '40-50';
  if (age < 60) return '50-60';
  return '60 فأكثر';
}

export function formatCurrencyEGP(amount: number): string {
  return `${amount.toLocaleString('ar-EG')} جنيه`;
}

export function formatArabicDateTime(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleString('ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}
