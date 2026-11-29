import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { diag } from '../../src/domain/diagnostics';
import { de } from '../../src/i18n/de';
import { en } from '../../src/i18n/en';
import {
  detectLanguage,
  diagnosticMessage,
  formatNumber,
  parseDecimal,
  translate,
} from '../../src/i18n';

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? sourceFiles(p) : /\.tsx?$/.test(p) ? [p] : [];
  });
}

describe('translations (REQ-I18N-001)', () => {
  it('German has exactly the English keys and no empty strings', () => {
    expect(Object.keys(de).sort()).toEqual(Object.keys(en).sort());
    for (const [k, v] of Object.entries(de)) expect(v.trim(), k).not.toBe('');
  });

  it('placeholders match between languages', () => {
    const placeholders = (s: string): string[] =>
      [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]!).sort();
    for (const key of Object.keys(en) as Array<keyof typeof en>) {
      expect(placeholders(de[key]), key).toEqual(placeholders(en[key]));
    }
  });

  it('every diagnostic code used in the source has a message in both languages', () => {
    const codes = new Set<string>();
    for (const file of sourceFiles('src')) {
      const text = readFileSync(file, 'utf8');
      for (const m of text.matchAll(/diag\(\s*'([\w.]+)'/g)) codes.add(m[1]!);
    }
    expect(codes.size).toBeGreaterThan(10);
    for (const code of codes) {
      expect(`diag.${code}` in en, `en diag.${code}`).toBe(true);
      expect(`diag.${code}` in de, `de diag.${code}`).toBe(true);
    }
  });

  it('formats diagnostics with localized numbers', () => {
    const d = diag('input.outOfRange', 'error', 'input', {
      params: { min: 20, max: 300, value: 5.5 },
    });
    expect(diagnosticMessage('en', d)).toContain('5.5');
    expect(diagnosticMessage('de', d)).toContain('5,5');
  });

  it('falls back to the code for unknown diagnostics', () => {
    expect(diagnosticMessage('en', diag('nope.unknown', 'error', 'input'))).toBe('nope.unknown');
  });

  it('interpolates and leaves unknown placeholders visible', () => {
    expect(translate('en', 'compat.fits', { max: 3 })).toBe('fits, up to 3 fans');
    expect(translate('en', 'compat.fits')).toContain('{max}');
  });
});

describe('decimal parsing (REQ-I18N-002)', () => {
  it.each([
    ['12.5', 12.5],
    ['12,5', 12.5],
    [' 7 ', 7],
    ['.5', 0.5],
    ['-3,25', -3.25],
    ['0', 0],
  ])('parses %s', (text, value) => expect(parseDecimal(text)).toBe(value));

  it.each([['1,234.5'], ['1.234,5'], ['abc'], [''], ['1e3'], ['1,2,3'], ['Infinity'], ['0x10']])(
    'rejects %s',
    (text) => expect(parseDecimal(text)).toBeNull(),
  );

  it('formats with the right decimal separator', () => {
    expect(formatNumber(12.5, 'en')).toBe('12.5');
    expect(formatNumber(12.5, 'de')).toBe('12,5');
    expect(formatNumber(1234.5, 'de')).toBe('1234,5');
  });

  it('detects the browser language', () => {
    expect(detectLanguage('de-AT')).toBe('de');
    expect(detectLanguage('fr')).toBe('en');
    expect(detectLanguage(undefined)).toBe('en');
  });
});
