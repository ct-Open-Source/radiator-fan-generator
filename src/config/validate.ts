import { LIMITS } from '../domain/constants';
import { diag, hasErrors, type Diagnostic } from '../domain/diagnostics';
import { SUPPORTED_FAN_SIZES_MM } from '../domain/fans';
import { createDefaultConfig } from './defaults';
import { migrateConfig } from './migrate';
import type { GeneratorConfig } from './types';

/**
 * Validation of UNTRUSTED input (imported JSON, URL parameter, localStorage).
 *
 * Rules:
 *  - Only known keys are read. Unknown keys are dropped (reported as info) and can
 *    never influence behaviour.
 *  - Missing keys fall back to defaults (reported as info).
 *  - Every number must be finite and inside its documented range.
 *  - Enumerations are checked against closed lists; nothing is ever evaluated.
 */

type NumberRule = { min: number; max: number };
type Rule =
  | ({ kind: 'number' } & NumberRule)
  | { kind: 'integer'; min: number; max: number }
  | { kind: 'boolean' }
  | { kind: 'enum'; values: readonly string[] }
  | { kind: 'fanSize' };

const num = (min: number, max: number): Rule => ({ kind: 'number', min, max });

/** Single table describing every configurable field; drives validation. */
const RULES: Record<string, Record<string, Rule>> = {
  radiator: {
    openingDepthMm: num(LIMITS.openingDepthMm.min, LIMITS.openingDepthMm.max),
    coverageWidthMm: num(LIMITS.coverageWidthMm.min, LIMITS.coverageWidthMm.max),
    availableHeightMm: num(LIMITS.availableHeightMm.min, LIMITS.availableHeightMm.max),
    installClearancePerSideMm: num(0, 5),
    heightClearanceMm: num(0, 10),
  },
  fans: {
    sizeMm: { kind: 'fanSize' },
    thicknessMm: num(LIMITS.fanThicknessMm.min, LIMITS.fanThicknessMm.max),
    populationMode: { kind: 'enum', values: ['max', 'count'] },
    count: { kind: 'integer', min: 1, max: LIMITS.maxFans },
  },
  attachment: {
    method: { kind: 'enum', values: ['magnet-side'] },
    magnetDiameterMm: num(LIMITS.magnetDiameterMm.min, LIMITS.magnetDiameterMm.max),
    magnetThicknessMm: num(LIMITS.magnetThicknessMm.min, LIMITS.magnetThicknessMm.max),
  },
  fanMounting: { method: { kind: 'enum', values: ['screws'] } },
  printer: {
    buildPlateXMm: num(LIMITS.buildVolumeMm.min, LIMITS.buildVolumeMm.max),
    buildPlateYMm: num(LIMITS.buildVolumeMm.min, LIMITS.buildVolumeMm.max),
    maxPrintHeightZMm: num(LIMITS.buildVolumeMm.min, LIMITS.buildVolumeMm.max),
    marginPerSideMm: num(LIMITS.printMarginMm.min, LIMITS.printMarginMm.max),
    nozzleDiameterMm: num(LIMITS.nozzleMm.min, LIMITS.nozzleMm.max),
  },
  design: {
    plateThicknessMm: num(1.2, 10),
    wallThicknessMm: num(0.8, 10),
    fanClearancePerSideMm: num(0, 3),
    magnetPocketDiametralClearanceMm: num(0, 2),
    magnetPocketAxialClearanceMm: num(0, 2),
    coverThicknessMm: num(0.2, 3),
    coverDiametralClearanceMm: num(0, 1),
    bondingSurfaceWidthMm: num(0.4, 6),
    minBackingThicknessMm: num(0.8, 10),
    screwPilotDiameterMm: num(2, 6),
    screwPadHeightMm: num(0, 12),
    screwTopSkinMm: num(0.4, 4),
    teardropPockets: { kind: 'boolean' },
  },
};

export interface ParseResult {
  /** Present only if there are no errors. */
  config: GeneratorConfig | null;
  diagnostics: Diagnostic[];
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function checkValue(path: string, value: unknown, rule: Rule, out: Diagnostic[]): boolean {
  switch (rule.kind) {
    case 'number':
    case 'integer': {
      if (typeof value !== 'number' || !Number.isFinite(value)) {
        out.push(diag('input.notANumber', 'error', 'input', { parameter: path }));
        return false;
      }
      if (rule.kind === 'integer' && !Number.isInteger(value)) {
        out.push(diag('input.notAnInteger', 'error', 'input', { parameter: path }));
        return false;
      }
      if (value < rule.min || value > rule.max) {
        out.push(
          diag('input.outOfRange', 'error', 'input', {
            parameter: path,
            params: { min: rule.min, max: rule.max, value },
          }),
        );
        return false;
      }
      return true;
    }
    case 'boolean':
      if (typeof value !== 'boolean') {
        out.push(diag('input.notABoolean', 'error', 'input', { parameter: path }));
        return false;
      }
      return true;
    case 'enum':
      if (typeof value !== 'string' || !rule.values.includes(value)) {
        out.push(
          diag('input.unsupportedOption', 'error', 'unsupported', {
            parameter: path,
            params: { allowed: rule.values.join(', ') },
          }),
        );
        return false;
      }
      return true;
    case 'fanSize':
      if (typeof value !== 'number' || !SUPPORTED_FAN_SIZES_MM.includes(value)) {
        out.push(
          diag('input.unsupportedFanSize', 'error', 'unsupported', {
            parameter: path,
            params: { allowed: SUPPORTED_FAN_SIZES_MM.join(', ') },
          }),
        );
        return false;
      }
      return true;
  }
}

/** Validate an arbitrary value as a configuration (after migration to the current schema). */
export function parseConfig(input: unknown): ParseResult {
  const diagnostics: Diagnostic[] = [];
  const migrated = migrateConfig(input);
  diagnostics.push(...migrated.diagnostics);
  if (hasErrors(migrated.diagnostics) || !isRecord(migrated.value)) {
    if (!hasErrors(diagnostics)) {
      diagnostics.push(diag('input.notAnObject', 'error', 'input'));
    }
    return { config: null, diagnostics };
  }
  const raw = migrated.value;
  const result = createDefaultConfig() as unknown as Record<string, Record<string, unknown>>;

  for (const [groupName, fields] of Object.entries(RULES)) {
    const group = raw[groupName];
    if (group === undefined) {
      diagnostics.push(
        diag('input.groupMissingUsingDefaults', 'info', 'input', { parameter: groupName }),
      );
      continue;
    }
    if (!isRecord(group)) {
      diagnostics.push(diag('input.notAnObject', 'error', 'input', { parameter: groupName }));
      continue;
    }
    for (const [fieldName, rule] of Object.entries(fields)) {
      const path = `${groupName}.${fieldName}`;
      const value = group[fieldName];
      if (value === undefined) {
        diagnostics.push(diag('input.missingUsingDefault', 'info', 'input', { parameter: path }));
        continue;
      }
      if (checkValue(path, value, rule, diagnostics)) {
        // Safe: groupName/fieldName come from our own RULES table, not from the input.
        (result[groupName] as Record<string, unknown>)[fieldName] = value;
      }
    }
    for (const key of Object.keys(group)) {
      if (!(key in fields)) {
        diagnostics.push(
          diag('input.unknownFieldIgnored', 'info', 'input', { parameter: `${groupName}.${key}` }),
        );
      }
    }
  }
  for (const key of Object.keys(raw)) {
    if (key !== 'schemaVersion' && !(key in RULES)) {
      diagnostics.push(diag('input.unknownFieldIgnored', 'info', 'input', { parameter: key }));
    }
  }

  if (hasErrors(diagnostics)) return { config: null, diagnostics };
  return { config: result as unknown as GeneratorConfig, diagnostics };
}

/** Parse a JSON string with a size limit. Never evaluates anything. */
export function parseConfigJson(text: string): ParseResult {
  if (new TextEncoder().encode(text).length > LIMITS.maxConfigBytes) {
    return { config: null, diagnostics: [diag('input.tooLarge', 'error', 'input')] };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { config: null, diagnostics: [diag('input.invalidJson', 'error', 'input')] };
  }
  return parseConfig(parsed);
}
