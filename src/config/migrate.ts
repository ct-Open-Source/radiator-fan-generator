import { diag, type Diagnostic } from '../domain/diagnostics';
import { SCHEMA_VERSION } from './types';

/**
 * Explicit, ordered schema migrations. To change the schema:
 *  1. bump SCHEMA_VERSION in types.ts,
 *  2. add `MIGRATIONS[oldVersion] = (v) => ...` returning the next version's shape,
 *  3. add a test in tests/unit/config.test.ts using a frozen old-version fixture.
 * A configuration from a NEWER schema than this build knows is rejected, never guessed.
 */
type Migration = (value: Record<string, unknown>) => Record<string, unknown>;

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

const MIGRATIONS: Record<number, Migration> = {
  /**
   * v1 -> v2: screws now go from the mount into the fan through countersunk holes, so the
   * screw boss / pilot-hole parameters disappear; new option groups fall back to defaults.
   * `radiator.availableHeightMm` stays, but is now only a hint.
   */
  1: (v) => {
    const next: Record<string, unknown> = { ...v, schemaVersion: 2 };
    if (isRecord(v['design'])) {
      const design = { ...v['design'] };
      delete design['screwPilotDiameterMm'];
      delete design['screwPadHeightMm'];
      delete design['screwTopSkinMm'];
      next['design'] = design;
    }
    return next;
  },
};

export interface MigrationResult {
  value: unknown;
  diagnostics: Diagnostic[];
}

export function migrateConfig(input: unknown): MigrationResult {
  if (!isRecord(input)) {
    return { value: input, diagnostics: [] };
  }
  let current = input;
  const declared = current['schemaVersion'];
  if (typeof declared !== 'number' || !Number.isInteger(declared) || declared < 1) {
    return {
      value: input,
      diagnostics: [
        diag('input.badSchemaVersion', 'error', 'input', { parameter: 'schemaVersion' }),
      ],
    };
  }
  let version: number = declared;
  if (version > SCHEMA_VERSION) {
    return {
      value: input,
      diagnostics: [
        diag('input.newerSchema', 'error', 'unsupported', {
          parameter: 'schemaVersion',
          params: { found: version, supported: SCHEMA_VERSION },
        }),
      ],
    };
  }
  while (version < SCHEMA_VERSION) {
    const step = MIGRATIONS[version];
    if (!step) {
      return {
        value: input,
        diagnostics: [
          diag('input.noMigrationPath', 'error', 'unsupported', { params: { from: version } }),
        ],
      };
    }
    current = step(current);
    version = current['schemaVersion'] as number;
  }
  return { value: current, diagnostics: [] };
}
