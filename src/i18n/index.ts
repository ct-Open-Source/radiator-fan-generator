import type { Diagnostic } from '../domain/diagnostics';
import { de } from './de';
import { en, type MessageKey, type Messages } from './en';

export type Language = 'en' | 'de';
export const LANGUAGES: readonly Language[] = ['en', 'de'];
export type { MessageKey };

const catalogs: Record<Language, Messages> = { en, de };

/** Translate a key and interpolate `{name}` placeholders. Values are inserted as plain text. */
export function translate(
  language: Language,
  key: MessageKey,
  params?: Record<string, string | number>,
): string {
  const template = catalogs[language][key];
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match,
  );
}

/** Message for a diagnostic. Falls back to the code so nothing is ever silently blank. */
export function diagnosticMessage(language: Language, d: Diagnostic): string {
  const key = `diag.${d.code}` as MessageKey;
  if (!(key in catalogs[language])) return d.code;
  const params: Record<string, string | number> = { ...(d.params ?? {}) };
  if (d.feature !== undefined && params['feature'] === undefined) params['feature'] = d.feature;
  return translate(language, key, localizeParams(language, params));
}

function localizeParams(
  language: Language,
  params: Record<string, string | number>,
): Record<string, string | number> {
  const out: Record<string, string | number> = {};
  for (const [k, v] of Object.entries(params))
    out[k] = typeof v === 'number' ? formatNumber(v, language) : v;
  return out;
}

/** Locale-aware number formatting (decimal point in English, decimal comma in German). */
export function formatNumber(value: number, language: Language, maxFractionDigits = 2): string {
  if (!Number.isFinite(value)) return '';
  return new Intl.NumberFormat(language === 'de' ? 'de-DE' : 'en-US', {
    maximumFractionDigits: maxFractionDigits,
    useGrouping: false,
  }).format(value);
}

/**
 * Parse a user-typed decimal. Accepts a decimal point OR a decimal comma (not both, so
 * "1,234.5" style thousands separators are rejected instead of being misread).
 * Returns null when the text is not a plain number.
 */
export function parseDecimal(text: string): number | null {
  const trimmed = text.trim();
  if (!/^[+-]?(\d+([.,]\d*)?|[.,]\d+)$/.test(trimmed)) return null;
  const value = Number(trimmed.replace(',', '.'));
  return Number.isFinite(value) ? value : null;
}

export function detectLanguage(navigatorLanguage: string | undefined): Language {
  return navigatorLanguage?.toLowerCase().startsWith('de') ? 'de' : 'en';
}
