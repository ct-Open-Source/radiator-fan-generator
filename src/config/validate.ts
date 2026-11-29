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
 *  - Cross-field consistency (e.g. travel >= preload) is checked by the solver, not here.
 */

type Rule =
  | { kind: 'number'; min: number; max: number }
  | { kind: 'nullableNumber'; min: number; max: number }
  | { kind: 'integer'; min: number; max: number }
  | { kind: 'nullableInteger'; min: number; max: number }
  | { kind: 'boolean' }
  | { kind: 'enum'; values: readonly string[] }
  | { kind: 'fanSize' }
  | { kind: 'group'; fields: Record<string, Rule> }
  | { kind: 'list'; max: number; item: Record<string, Rule> };

const num = (min: number, max: number): Rule => ({ kind: 'number', min, max });
const int = (min: number, max: number): Rule => ({ kind: 'integer', min, max });
const en = (...values: string[]): Rule => ({ kind: 'enum', values });
const bool: Rule = { kind: 'boolean' };
const group = (fields: Record<string, Rule>): Rule => ({ kind: 'group', fields });

/** Single table describing every configurable field; drives validation. */
const ROOT: Record<string, Rule> = {
  radiator: group({
    openingDepthMm: num(LIMITS.openingDepthMm.min, LIMITS.openingDepthMm.max),
    coverageWidthMm: num(LIMITS.coverageWidthMm.min, LIMITS.coverageWidthMm.max),
    availableHeightMm: {
      kind: 'nullableNumber',
      min: LIMITS.availableHeightMm.min,
      max: LIMITS.availableHeightMm.max,
    },
    installClearancePerSideMm: num(0, 5),
    heightClearanceMm: num(0, 10),
    obstructions: {
      kind: 'list',
      max: LIMITS.maxObstructions,
      item: {
        xStartMm: num(-100, LIMITS.coverageWidthMm.max),
        widthMm: num(0.1, LIMITS.coverageWidthMm.max),
        yStartMm: num(-100, LIMITS.openingDepthMm.max),
        depthMm: num(0.1, LIMITS.openingDepthMm.max),
        zStartMm: num(-300, 600),
        heightMm: num(0.1, 600),
      },
    },
  }),
  fans: group({
    sizeMm: { kind: 'fanSize' },
    thicknessMm: num(LIMITS.fanThicknessMm.min, LIMITS.fanThicknessMm.max),
    populationMode: en('max', 'count', 'spacing', 'material-saving'),
    count: int(1, LIMITS.maxFans),
    spacingMm: num(0, 300),
    placement: en('under-plate', 'inline'),
    emptySlots: en('none', 'closed', 'open', 'future'),
    custom: group({
      enabled: bool,
      sizeMm: num(20, 250),
      mountingHoleSpacingMm: num(10, 240),
      mountingHoleDiameterMm: num(1.5, 8),
      airflowOpeningDiameterMm: num(10, 240),
    }),
  }),
  attachment: group({
    method: en('magnet-side', 'magnet-up', 'magnet-side-up', 'press-fit', 'magnet-side-press-fit'),
    magnetDiameterMm: num(LIMITS.magnetDiameterMm.min, LIMITS.magnetDiameterMm.max),
    magnetThicknessMm: num(LIMITS.magnetThicknessMm.min, LIMITS.magnetThicknessMm.max),
    magnetSitesPerModuleOverride: { kind: 'nullableInteger', min: 1, max: 12 },
  }),
  compliant: group({
    preloadMm: num(0, 3),
    travelMm: num(0.2, 6),
    thicknessMm: num(0.8, 5),
    armLengthMm: num(6, 80),
    heightMm: num(3, 60),
    padLengthMm: num(2, 40),
    padRecess: bool,
    padRecessDepthMm: num(0.3, 3),
  }),
  fanMounting: group({
    method: en('screws', 'rubber', 'clips'),
    rubberHoleDiameterMm: num(2, 10),
    rubberNeckLengthMm: num(0.8, 6),
    clipArmThicknessMm: num(0.8, 5),
    clipArmLengthMm: num(6, 60),
    clipLipDepthMm: num(0.4, 3),
    clipTravelMm: num(0.4, 5),
  }),
  connectors: group({
    enabled: bool,
    clearancePerSideMm: num(0, 1),
    thermalGapMm: num(0, 5),
    tabLengthMm: num(3, 20),
    tabRootWidthMm: num(3, 30),
    tabTipWidthMm: num(4, 40),
  }),
  cable: group({
    mode: en('none', 'tie-points', 'guide'),
    side: en('plusY', 'minusY'),
    cableWidthMm: num(1.5, 15),
    guideHeightMm: num(2, 20),
  }),
  accessories: group({
    sensorHolder: bool,
    sensorDiameterMm: num(2, 20),
  }),
  printer: group({
    buildPlateXMm: num(LIMITS.buildVolumeMm.min, LIMITS.buildVolumeMm.max),
    buildPlateYMm: num(LIMITS.buildVolumeMm.min, LIMITS.buildVolumeMm.max),
    maxPrintHeightZMm: num(LIMITS.buildVolumeMm.min, LIMITS.buildVolumeMm.max),
    marginPerSideMm: num(LIMITS.printMarginMm.min, LIMITS.printMarginMm.max),
    nozzleDiameterMm: num(LIMITS.nozzleMm.min, LIMITS.nozzleMm.max),
  }),
  design: group({
    plateThicknessMm: num(1.2, 10),
    wallThicknessMm: num(0.8, 10),
    fanClearancePerSideMm: num(0, 3),
    magnetPocketDiametralClearanceMm: num(0, 2),
    magnetPocketAxialClearanceMm: num(0, 2),
    coverThicknessMm: num(0.2, 3),
    coverDiametralClearanceMm: num(0, 1),
    bondingSurfaceWidthMm: num(0.4, 6),
    minBackingThicknessMm: num(0.8, 10),
    screwHeadDiameterMm: num(2, 12),
    screwShankDiameterMm: num(1.2, 8),
    screwLengthMm: num(3, 30),
    screwHoleClearanceMm: num(0, 1.5),
    cornerRadiusMm: num(0, 10),
    edgeChamferMm: num(0, 3),
    teardropPockets: bool,
  }),
};

export interface ParseResult {
  /** Present only if there are no errors. */
  config: GeneratorConfig | null;
  diagnostics: Diagnostic[];
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function checkScalar(path: string, value: unknown, rule: Rule, out: Diagnostic[]): boolean {
  const range = (min: number, max: number, integer: boolean): boolean => {
    if (typeof value !== 'number' || !Number.isFinite(value)) {
      out.push(diag('input.notANumber', 'error', 'input', { parameter: path }));
      return false;
    }
    if (integer && !Number.isInteger(value)) {
      out.push(diag('input.notAnInteger', 'error', 'input', { parameter: path }));
      return false;
    }
    if (value < min || value > max) {
      out.push(
        diag('input.outOfRange', 'error', 'input', {
          parameter: path,
          params: { min, max, value },
        }),
      );
      return false;
    }
    return true;
  };
  switch (rule.kind) {
    case 'number':
      return range(rule.min, rule.max, false);
    case 'integer':
      return range(rule.min, rule.max, true);
    case 'nullableNumber':
      return value === null ? true : range(rule.min, rule.max, false);
    case 'nullableInteger':
      return value === null ? true : range(rule.min, rule.max, true);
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
    default:
      return false;
  }
}

/** Parse the fields of one group into `target`, which already holds the defaults. */
function parseGroup(
  raw: Record<string, unknown>,
  fields: Record<string, Rule>,
  target: Record<string, unknown>,
  path: string,
  out: Diagnostic[],
  requireAll: boolean,
): void {
  for (const [name, rule] of Object.entries(fields)) {
    const here = path ? `${path}.${name}` : name;
    const value = raw[name];
    if (value === undefined) {
      if (requireAll) out.push(diag('input.missingField', 'error', 'input', { parameter: here }));
      else
        out.push(
          diag(
            rule.kind === 'group' ? 'input.groupMissingUsingDefaults' : 'input.missingUsingDefault',
            'info',
            'input',
            { parameter: here },
          ),
        );
      continue;
    }
    if (rule.kind === 'group') {
      if (!isRecord(value)) {
        out.push(diag('input.notAnObject', 'error', 'input', { parameter: here }));
        continue;
      }
      const child = isRecord(target[name]) ? (target[name] as Record<string, unknown>) : {};
      parseGroup(value, rule.fields, child, here, out, requireAll);
      target[name] = child;
    } else if (rule.kind === 'list') {
      if (!Array.isArray(value) || value.length > rule.max) {
        out.push(
          diag(Array.isArray(value) ? 'input.listTooLong' : 'input.notAList', 'error', 'input', {
            parameter: here,
            params: { max: rule.max },
          }),
        );
        continue;
      }
      const items: Array<Record<string, unknown>> = [];
      value.forEach((item, index) => {
        const itemPath = `${here}[${index}]`;
        if (!isRecord(item)) {
          out.push(diag('input.notAnObject', 'error', 'input', { parameter: itemPath }));
          return;
        }
        const copy: Record<string, unknown> = {};
        parseGroup(item, rule.item, copy, itemPath, out, true);
        items.push(copy);
      });
      target[name] = items;
    } else if (checkScalar(here, value, rule, out)) {
      target[name] = value;
    }
    // unknown keys
  }
  for (const key of Object.keys(raw)) {
    if (!(key in fields) && !(path === '' && key === 'schemaVersion')) {
      out.push(
        diag('input.unknownFieldIgnored', 'info', 'input', {
          parameter: path ? `${path}.${key}` : key,
        }),
      );
    }
  }
}

/** Validate an arbitrary value as a configuration (after migration to the current schema). */
export function parseConfig(input: unknown): ParseResult {
  const diagnostics: Diagnostic[] = [];
  const migrated = migrateConfig(input);
  diagnostics.push(...migrated.diagnostics);
  if (hasErrors(migrated.diagnostics) || !isRecord(migrated.value)) {
    if (!hasErrors(diagnostics)) diagnostics.push(diag('input.notAnObject', 'error', 'input'));
    return { config: null, diagnostics };
  }
  const result = createDefaultConfig() as unknown as Record<string, unknown>;
  parseGroup(migrated.value, ROOT, result, '', diagnostics, false);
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
