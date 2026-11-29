import { describe, expect, it } from 'vitest';
import { createDefaultConfig } from '../../src/config/defaults';
import { parseConfig, parseConfigJson } from '../../src/config/validate';
import { LIMITS } from '../../src/domain/constants';
import { solve } from '../../src/solver/solve';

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
    ['height below the minimum', { radiator: { availableHeightMm: 3 } }],
    ['height as text', { radiator: { availableHeightMm: '60' } }],
    [
      'obstruction list too long',
      {
        radiator: {
          obstructions: Array.from({ length: 9 }, () => ({
            xStartMm: 0,
            widthMm: 1,
            yStartMm: 0,
            depthMm: 1,
            zStartMm: 0,
            heightMm: 1,
          })),
        },
      },
    ],
    ['obstruction with a missing field', { radiator: { obstructions: [{ xStartMm: 0 }] } }],
    ['obstruction that is not an object', { radiator: { obstructions: [5] } }],
    ['obstructions that are not a list', { radiator: { obstructions: {} } }],
    ['nested enum', { cable: { mode: 'tubes' } }],
    ['nested number', { compliant: { travelMm: -1 } }],
    ['fractional magnet site override', { attachment: { magnetSitesPerModuleOverride: 1.5 } }],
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

describe('optional height and new option groups (schema v2)', () => {
  it('accepts null as "height unknown" and a number as the hint', () => {
    expect(
      parseConfig({ schemaVersion: 2, radiator: { availableHeightMm: null } }).config?.radiator
        .availableHeightMm,
    ).toBeNull();
    expect(
      parseConfig({ schemaVersion: 2, radiator: { availableHeightMm: 70 } }).config?.radiator
        .availableHeightMm,
    ).toBe(70);
    expect(createDefaultConfig().radiator.availableHeightMm).toBeNull();
  });

  it('parses nested groups and obstruction lists, reporting the item path on errors', () => {
    const ok = parseConfig({
      schemaVersion: 2,
      fans: { custom: { enabled: true, sizeMm: 100 }, placement: 'inline' },
      radiator: {
        obstructions: [
          { xStartMm: 10, widthMm: 5, yStartMm: 0, depthMm: 5, zStartMm: 0, heightMm: 30 },
        ],
      },
    });
    expect(ok.config?.fans.custom.enabled).toBe(true);
    expect(ok.config?.fans.custom.sizeMm).toBe(100);
    expect(ok.config?.fans.placement).toBe('inline');
    expect(ok.config?.radiator.obstructions).toHaveLength(1);
    const bad = parseConfig({
      schemaVersion: 2,
      radiator: {
        obstructions: [
          { xStartMm: 10, widthMm: -5, yStartMm: 0, depthMm: 5, zStartMm: 0, heightMm: 30 },
        ],
      },
    });
    expect(bad.config).toBeNull();
    expect(bad.diagnostics.find((d) => d.code === 'input.outOfRange')?.parameter).toBe(
      'radiator.obstructions[0].widthMm',
    );
  });
});

describe('schema migration v1 -> v2 (REQ-CFG-003)', () => {
  /** Frozen fixture: a configuration exported by the first release (schema v1). Do not edit. */
  const v1 = {
    schemaVersion: 1,
    radiator: {
      openingDepthMm: 80,
      coverageWidthMm: 400,
      availableHeightMm: 55,
      installClearancePerSideMm: 0.5,
      heightClearanceMm: 0.5,
    },
    fans: { sizeMm: 60, thicknessMm: 25, populationMode: 'count', count: 3 },
    attachment: { method: 'magnet-side', magnetDiameterMm: 8, magnetThicknessMm: 2 },
    fanMounting: { method: 'screws' },
    printer: {
      buildPlateXMm: 250,
      buildPlateYMm: 210,
      maxPrintHeightZMm: 200,
      marginPerSideMm: 5,
      nozzleDiameterMm: 0.4,
    },
    design: {
      plateThicknessMm: 2.4,
      wallThicknessMm: 2.4,
      fanClearancePerSideMm: 0.3,
      magnetPocketDiametralClearanceMm: 0.5,
      magnetPocketAxialClearanceMm: 0.2,
      coverThicknessMm: 0.6,
      coverDiametralClearanceMm: 0.2,
      bondingSurfaceWidthMm: 1.5,
      minBackingThicknessMm: 2,
      screwPilotDiameterMm: 3.4,
      screwPadHeightMm: 4,
      screwTopSkinMm: 1.2,
      teardropPockets: true,
    },
  };

  it('keeps every value the old file had and fills the new options with defaults', () => {
    const r = parseConfig(JSON.parse(JSON.stringify(v1)));
    expect(r.config).not.toBeNull();
    const c = r.config!;
    expect(c.schemaVersion).toBe(2);
    expect(c.radiator.openingDepthMm).toBe(80);
    expect(c.radiator.availableHeightMm).toBe(55); // still there, now only a hint
    expect(c.fans.sizeMm).toBe(60);
    expect(c.fans.populationMode).toBe('count');
    expect(c.fans.count).toBe(3);
    expect(c.attachment.magnetDiameterMm).toBe(8);
    expect(c.printer.buildPlateXMm).toBe(250);
    expect(c.fans.placement).toBe('under-plate');
    expect(c.connectors.enabled).toBe(false);
    expect(c.cable.mode).toBe('none');
    expect(c.radiator.obstructions).toEqual([]);
  });

  it('drops the removed screw boss parameters without complaining about unknown fields', () => {
    const r = parseConfig(JSON.parse(JSON.stringify(v1)));
    expect(r.diagnostics.filter((d) => d.code === 'input.unknownFieldIgnored')).toEqual([]);
    expect(JSON.stringify(r.config)).not.toContain('screwPilot');
  });

  it('the migrated configuration solves like a native one', () => {
    expect(solve(parseConfig(JSON.parse(JSON.stringify(v1))).config!).valid).toBe(true);
  });
});
