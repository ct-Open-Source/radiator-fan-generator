import { describe, expect, it } from 'vitest';
import { createDefaultConfig } from '../../src/config/defaults';
import { parseConfig, parseConfigJson } from '../../src/config/validate';
import { LIMITS } from '../../src/domain/constants';

describe('configuration validation (REQ-CFG-001..004)', () => {
  it('accepts the default configuration without errors', () => {
    const result = parseConfig(JSON.parse(JSON.stringify(createDefaultConfig())));
    expect(result.config).not.toBeNull();
    expect(result.diagnostics.filter((d) => d.severity === 'error')).toEqual([]);
  });

  it('round-trips through JSON unchanged', () => {
    const config = createDefaultConfig();
    expect(parseConfigJson(JSON.stringify(config)).config).toEqual(config);
  });

  it.each([
    ['non-finite', { radiator: { openingDepthMm: Number.NaN } }],
    ['out of range', { radiator: { openingDepthMm: 5 } }],
    ['wrong type', { radiator: { openingDepthMm: '90' } }],
    ['unsupported fan size', { fans: { sizeMm: 100 } }],
    ['non-integer count', { fans: { count: 2.5 } }],
    ['unknown enum value', { attachment: { method: 'glue' } }],
  ])('rejects %s', (_name, patch) => {
    const result = parseConfig({ schemaVersion: 1, ...patch });
    expect(result.config).toBeNull();
    expect(result.diagnostics.some((d) => d.severity === 'error')).toBe(true);
  });

  it('reports the affected parameter path', () => {
    const result = parseConfig({ schemaVersion: 1, radiator: { openingDepthMm: 5 } });
    expect(result.diagnostics.find((d) => d.code === 'input.outOfRange')?.parameter).toBe(
      'radiator.openingDepthMm',
    );
  });

  it('drops unknown fields and never lets them alter behaviour', () => {
    const input = {
      schemaVersion: 1,
      __proto__: { polluted: true },
      constructor: { x: 1 },
      extra: 'ignored',
      radiator: { openingDepthMm: 80, evil: '() => alert(1)' },
    };
    const result = parseConfig(JSON.parse(JSON.stringify(input)));
    expect(result.config?.radiator.openingDepthMm).toBe(80);
    expect(JSON.stringify(result.config)).not.toContain('evil');
    expect(
      result.diagnostics.filter((d) => d.code === 'input.unknownFieldIgnored').length,
    ).toBeGreaterThan(0);
    expect(({} as Record<string, unknown>)['polluted']).toBeUndefined();
  });

  it('rejects a schema newer than this build instead of guessing', () => {
    const result = parseConfig({ schemaVersion: 99 });
    expect(result.config).toBeNull();
    expect(result.diagnostics[0]?.code).toBe('input.newerSchema');
  });

  it.each([[undefined], ['1'], [0], [1.5]])('rejects schemaVersion %s', (v) => {
    expect(parseConfig({ schemaVersion: v }).config).toBeNull();
  });

  it('rejects invalid JSON and oversized payloads', () => {
    expect(parseConfigJson('{nope').diagnostics[0]?.code).toBe('input.invalidJson');
    const big = JSON.stringify({ schemaVersion: 1, pad: 'x'.repeat(LIMITS.maxConfigBytes) });
    expect(parseConfigJson(big).diagnostics[0]?.code).toBe('input.tooLarge');
  });

  it('rejects non-object roots', () => {
    for (const v of [null, 1, 'x', [], true]) expect(parseConfig(v).config).toBeNull();
  });
});
