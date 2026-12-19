const BLOCKED_TERMS = [
  'سبام',
  'احتيال',
  'إعلان مجاني',
  'http://',
  'https://',
  'www.',
  '<script',
  'javascript:',
];

export function countArabicWords(text: string): number {
  return text
    .trim()
    .split(/\s+/)
    .filter((token) => token.length > 0).length;
}

export function hasInappropriateContent(text: string): boolean {
  const normalized = text.toLowerCase();
  return BLOCKED_TERMS.some((term) => normalized.includes(term));
}

export function generateReferenceCode(prefix: 'SUB2026' | 'CERT-2026' = 'SUB2026'): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  const values = new Uint8Array(8);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(values);
  } else {
    for (let i = 0; i < values.length; i++) {
      values[i] = Math.floor(Math.random() * 256);
    }
  }
  for (let i = 0; i < 8; i++) {
    suffix += alphabet[values[i] % alphabet.length];
  }
  return `${prefix}-${suffix}`;
}

export function submissionIdToCertCode(submissionId: string): string {
  if (submissionId.startsWith('SUB2026-')) {
    return submissionId.replace('SUB2026-', 'CERT-2026-');
  }
  return `CERT-2026-${submissionId.slice(-8).toUpperCase().replace(/[^A-Z0-9]/g, 'X')}`;
}

export function certCodeToSubmissionId(code: string): string {
  const cleaned = code.trim().toUpperCase();
  if (cleaned.startsWith('CERT-2026-')) {
    return cleaned.replace('CERT-2026-', 'SUB2026-');
  }
  return cleaned;
}

export function sanitizeExternalUrl(url: string): string | null {
  try {
    if (url.startsWith('/src/assets/images/')) return url;
    const parsed = new URL(url);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function formatArabicDate(ms?: number): string {
  if (!ms) return '18 ديسمبر 2026';
  try {
    return new Intl.DateTimeFormat('ar-SA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(new Date(ms));
  } catch {
    return '18 ديسمبر 2026';
  }
}
