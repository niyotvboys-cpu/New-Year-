import { TRANSLATIONS, type AppLanguage } from './i18n';

export interface NameValidationResult {
  valid: boolean;
  sanitized: string;
  error: string | null;
}

export function validateSenderName(
  rawInput: string,
  lang: AppLanguage = 'en'
): NameValidationResult {
  const t = TRANSLATIONS[lang].wish;
  const collapsed = rawInput.replace(/[<>]/g, '').replace(/\s+/g, ' ').trim();

  if (!collapsed) {
    return {
      valid: false,
      sanitized: '',
      error: t.errorEmptyName,
    };
  }

  if (collapsed.length < 2) {
    return {
      valid: false,
      sanitized: collapsed,
      error: t.errorShortName,
    };
  }

  if (collapsed.length > 40) {
    return {
      valid: false,
      sanitized: collapsed.slice(0, 40),
      error: t.errorLongName,
    };
  }

  if (!/[\p{L}\p{N}]/u.test(collapsed)) {
    return {
      valid: false,
      sanitized: '',
      error: t.errorInvalidName,
    };
  }

  return {
    valid: true,
    sanitized: collapsed,
    error: null,
  };
}

export function buildPersonalizedMessage(
  senderName: string,
  lang: AppLanguage = 'en'
): string {
  if (lang === 'rw') {
    return `Umwaka Mushya Muhire 2027! 🎆✨\nNkwifurije ibyishimo, intsinzi, urukundo n'imigisha itagira akagero.\nN'urukundo ruvuye kwa ${senderName}.`;
  }
  return `Happy New Year 2027! 🎆✨\nWishing you happiness, success, love and endless blessings.\nWith love from ${senderName}.`;
}

export function buildInviteShareText(
  senderName: string,
  shareUrl: string,
  lang: AppLanguage = 'en'
): string {
  if (lang === 'rw') {
    return `${senderName} arashaka kukwifuriza Umwaka Mushya Muhire 2027! 🎆✨\nKanda kuri iyi link hasi aha urebe impano yawe:\n${shareUrl}`;
  }
  return `${senderName} wants to wish you Happy New Year 2027! 🎆✨\nClick on the link below to check your gift:\n${shareUrl}`;
}

export function buildShareableUrl(
  senderName: string,
  wishId?: string,
  lang: AppLanguage = 'en'
): string {
  if (typeof window === 'undefined') return '';
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  if (wishId) {
    url.searchParams.set('w', wishId);
  }
  url.searchParams.set('from', senderName);
  if (lang === 'rw') {
    url.searchParams.set('lang', 'rw');
  }
  return url.toString();
}

export function readIncomingSenderFromUrl(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('from') || params.get('name') || params.get('sender');
    if (!raw) return null;
    const check = validateSenderName(raw);
    return check.valid ? check.sanitized : null;
  } catch {
    return null;
  }
}

export function readIncomingWishIdFromUrl(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('w');
    if (!raw) return null;
    const cleaned = raw.trim();
    return /^[a-zA-Z0-9_-]{3,128}$/.test(cleaned) ? cleaned : null;
  } catch {
    return null;
  }
}

export async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
