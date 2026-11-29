import type { GeneratorConfig } from '../config/types';
import { diag, hasErrors, type Diagnostic } from '../domain/diagnostics';
import { FAN_CATALOG, type FanDefinition } from '../domain/fans';
import { cellSpec, type CellSpec } from './cells';
import {
  clipDims,
  clipEstimate,
  springDims,
  springEstimate,
  WARN_STRAIN_PERCENT,
  type SpringDims,
  type SpringEstimate,
} from './compliant';
import {
  fanHoleOffsetsMm,
  maxAssemblyHeightMm,
  moduleDepthMm,
  moduleOffsetZMm,
  resolveFan,
  screwDims,
  type ScrewDims,
  usesMagnets,
  usesSideMagnets,
  usesSprings,
  usesUpMagnets,
  fanZRangeMm,
} from './derived';
import { assemblyExtent, moduleHeightMm, upColumnTopZMm, type AssemblyExtent } from './heights';
import {
  maxFanCountFor,
  maxFanCountForSpacing,
  solveLayout,
  type Layout,
  type ModuleSpec,
} from './layout';
import {
  computeMagnetLimits,
  computeMagnetPocket,
  type MagnetLimits,
  type MagnetPocketDims,
} from './magnet';
import { cableBandY, cutoutHitsSite, planModule, upColumnsFit } from './plan';

/**
 * Pipeline stages 3-6 (docs/ARCHITECTURE.md): compatibility, layout, module boundaries.
 * Pure: no geometry kernel, no DOM. Safe to unit test and property test.
 */

export interface FanOption {
  sizeMm: number;
  custom: boolean;
  compatible: boolean;
  maxFanCount: number;
  /** Fan-specific reasons the size is rejected (errors) or caveats (warnings). */
  diagnostics: Diagnostic[];
}

export interface HeightHint {
  availableMm: number;
  assemblyMm: number;
  /** > 0: the construction is taller than the available height and will stick out. */
  protrusionMm: number;
}

export interface Solution {
  config: GeneratorConfig;
  fan: FanDefinition;
  pocket: MagnetPocketDims;
  spring: SpringDims | null;
  springEstimate: SpringEstimate | null;
  screw: ScrewDims;
  cell: CellSpec;
  /** Tallest module feature above the plate underside (module frame). */
  moduleHeightMm: number;
  extent: AssemblyExtent;
  /** Fan + module: the Z the whole assembly occupies. */
  assemblyHeightMm: number;
  /** Present when an available height was given. Purely informational. */
  heightHint: HeightHint | null;
  fanOptions: FanOption[];
  recommendedFanSizeMm: number | null;
  magnetLimits: MagnetLimits;
  layout: Layout | null;
  diagnostics: Diagnostic[];
  /** True only if a printable, valid layout exists. Export must be disabled otherwise. */
  valid: boolean;
}

const round2 = (v: number): number => Math.round(v * 100) / 100;

/** Usable print area: long side, short side. */
export function printableLengthMm(config: GeneratorConfig): { lengthMm: number; widthMm: number } {
  const p = config.printer;
  const x = p.buildPlateXMm - 2 * p.marginPerSideMm;
  const y = p.buildPlateYMm - 2 * p.marginPerSideMm;
  return { lengthMm: Math.max(x, y), widthMm: Math.min(x, y) };
}

/** Longest module the printer accepts, leaving room for a dovetail tab. */
export function maxModuleLengthMm(config: GeneratorConfig): number {
  const tab = config.connectors.enabled ? config.connectors.tabLengthMm : 0;
  return printableLengthMm(config).lengthMm - tab;
}

/** Fan-specific checks: depth, screw/rubber hole geometry, mounting-method compatibility. */
function fanChecks(config: GeneratorConfig, fan: FanDefinition): Diagnostic[] {
  const out: Diagnostic[] = [];
  const f = { fan: fan.sizeMm };
  const depth = moduleDepthMm(config);
  const requiredDepth = fan.sizeMm + 2 * config.design.fanClearancePerSideMm;
  if (requiredDepth > depth) {
    out.push(
      diag('fan.depthTooSmall', 'error', 'layout', {
        parameter: 'radiator.openingDepthMm',
        params: { ...f, required: round2(requiredDepth), available: round2(depth) },
      }),
    );
  }

  // Hole positions: the countersink / rubber seat must stay on the plate and clear of the opening.
  const h = fan.mountingHoleSpacingMm / 2;
  const seatRadius =
    config.fanMounting.method === 'rubber'
      ? config.fanMounting.rubberHoleDiameterMm / 2 + 1.5
      : config.fanMounting.method === 'screws'
        ? screwDims(config).countersinkDiameterMm / 2
        : 0;
  const holeEdge = depth / 2 - h;
  if (seatRadius > 0 && holeEdge < seatRadius + 0.5) {
    out.push(diag('fan.holeOutsidePlate', 'error', 'layout', { params: f }));
  }
  if (seatRadius > 0 && Math.hypot(h, h) - seatRadius < fan.airflowOpeningDiameterMm / 2 + 0.8) {
    out.push(diag('fan.holeHitsOpening', 'error', 'layout', { params: f }));
  }
  if (fan.mountingHoleSpacingMm >= fan.sizeMm || fan.airflowOpeningDiameterMm >= fan.sizeMm) {
    out.push(diag('fan.customInvalid', 'error', 'input', { parameter: 'fans.custom', params: f }));
  }
  return out;
}

function maxCountFor(config: GeneratorConfig, fan: FanDefinition, cellWidthMm: number): number {
  const W = config.radiator.coverageWidthMm;
  return config.fans.populationMode === 'spacing'
    ? maxFanCountForSpacing(W, fan.sizeMm, cellWidthMm, config.fans.spacingMm)
    : maxFanCountFor(W, fan.sizeMm, cellWidthMm);
}

function evaluateFan(
  config: GeneratorConfig,
  fan: FanDefinition,
  custom: boolean,
  cellWidthMm: number,
): FanOption {
  const out = fanChecks(config, fan);
  const print = printableLengthMm(config);
  const maxFanCount = maxCountFor(config, fan, cellWidthMm);
  if (maxFanCount < 1) {
    out.push(
      diag('fan.noRoomAlongCoverage', 'error', 'layout', {
        parameter: 'radiator.coverageWidthMm',
        params: {
          fan: fan.sizeMm,
          required: round2(fan.sizeMm + 2 * cellWidthMm),
          available: config.radiator.coverageWidthMm,
        },
      }),
    );
  }
  if (moduleDepthMm(config) > print.widthMm) {
    out.push(
      diag('print.depthExceedsBuildPlate', 'error', 'layout', {
        parameter: 'printer.buildPlateYMm',
        params: { required: round2(moduleDepthMm(config)), available: round2(print.widthMm) },
      }),
    );
  }
  const slotLen = fan.sizeMm + 2 * cellWidthMm;
  if (slotLen > maxModuleLengthMm(config)) {
    out.push(
      diag('print.pitchExceedsBuildPlate', 'error', 'layout', {
        parameter: 'printer.buildPlateXMm',
        params: {
          fan: fan.sizeMm,
          required: round2(slotLen),
          available: round2(maxModuleLengthMm(config)),
        },
      }),
    );
  }
  const errors = hasErrors(out);
  return {
    sizeMm: fan.sizeMm,
    custom,
    compatible: !errors && maxFanCount >= 1,
    maxFanCount: errors ? 0 : maxFanCount,
    diagnostics: out,
  };
}

/** FNV-1a 32-bit hash for deterministic part keys. */
function hash32(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

const r3 = (v: number): number => Math.round(v * 1000) / 1000;

function moduleSignature(m: ModuleSpec): string {
  return JSON.stringify([
    r3(m.lengthMm),
    m.slots.map((s) => [s.kind, r3(s.centerLocalXMm)]),
    m.sitesLocalXMm.map(r3),
    m.socketLeft,
    m.tabRight,
    m.freeLeft,
    m.freeRight,
    m.plan.cableSegmentsX.map(([a, b]) => [r3(a), r3(b)]),
    m.plan.tieSlotsX.map(r3),
    m.plan.passageSlotsX.map(r3),
    m.plan.cutouts.map((c) => [c.x0, c.x1, c.y0, c.y1, c.z0, c.z1].map(r3)),
  ]);
}

/** Assign `partKey` (geometry identity) and a unique readable `fileStem` to every module. */
function assignPartNames(modules: ModuleSpec[], config: GeneratorConfig, fan: FanDefinition): void {
  const stems = new Map<string, Map<string, number>>(); // stem -> (key -> variant index)
  for (const m of modules) {
    const sig = moduleSignature(m);
    m.partKey = `m-${hash32(sig)}`;
    const fans = m.fanCount;
    const future = m.slots.filter((s) => s.kind === 'future').length;
    const closed = m.slots.filter((s) => s.kind === 'closed').length;
    const role = config.connectors.enabled && m.role !== 'single' ? `${m.role}-` : '';
    const stem = `module-${role}${fans}fan${fans === 1 ? '' : 's'}${future ? `-${future}future` : ''}${closed ? `-${closed}blank` : ''}-${fan.sizeMm}mm`;
    const bucket = stems.get(stem) ?? new Map<string, number>();
    if (!bucket.has(m.partKey)) bucket.set(m.partKey, bucket.size);
    stems.set(stem, bucket);
    const variant = bucket.get(m.partKey)!;
    m.fileStem = variant === 0 ? stem : `${stem}-v${variant + 1}`;
  }
}

export function solve(config: GeneratorConfig): Solution {
  const fan = resolveFan(config);
  const diagnostics: Diagnostic[] = [];
  const pocket = computeMagnetPocket(config);
  const cell = cellSpec(config);
  const screw = screwDims(config);
  const extent = assemblyExtent(config);
  const spring = usesSprings(config) ? springDims(config) : null;
  const estimate = usesSprings(config) ? springEstimate(config) : null;
  const modHeight = moduleHeightMm(config);
  const D = moduleDepthMm(config);

  // ---- compatibility of every fan size ------------------------------------------------
  const fanOptions: FanOption[] = config.fans.custom.enabled
    ? [evaluateFan(config, fan, true, cell.reserveMm)]
    : FAN_CATALOG.map((f) => evaluateFan(config, f, false, cell.reserveMm));
  const selected = fanOptions.find((o) =>
    config.fans.custom.enabled ? o.custom : o.sizeMm === fan.sizeMm,
  )!;
  const compatibleSizes = fanOptions.filter((o) => o.compatible).map((o) => o.sizeMm);
  const recommendedFanSizeMm = compatibleSizes.length ? Math.max(...compatibleSizes) : null;

  // ---- mounting-method consistency ----------------------------------------------------
  const method = config.fanMounting.method;
  if (method === 'clips' && config.fans.placement !== 'inline') {
    diagnostics.push(
      diag('clip.needsInline', 'error', 'unsupported', { parameter: 'fanMounting.method' }),
    );
  }
  if (method === 'screws') {
    if (screw.countersinkDepthMm > config.design.plateThicknessMm - 0.8) {
      diagnostics.push(
        diag('screw.plateTooThin', 'error', 'layout', {
          parameter: 'design.plateThicknessMm',
          params: {
            needed: round2(screw.countersinkDepthMm + 0.8),
            plate: config.design.plateThicknessMm,
          },
        }),
      );
    }
    if (screw.engagementIntoFanMm < 1.5 * config.design.screwShankDiameterMm) {
      diagnostics.push(
        diag('screw.engagementLow', 'warning', 'layout', {
          parameter: 'design.screwLengthMm',
          params: { engagement: round2(screw.engagementIntoFanMm) },
        }),
      );
    }
    if (screw.engagementIntoFanMm > config.fans.thicknessMm) {
      diagnostics.push(
        diag('screw.tooLongForFan', 'warning', 'layout', { parameter: 'design.screwLengthMm' }),
      );
    }
    if (fan.mountingHoleDiameterMm - config.design.screwShankDiameterMm > 1.5) {
      diagnostics.push(
        diag('screw.thinnerThanFanHole', 'warning', 'layout', {
          params: { hole: fan.mountingHoleDiameterMm, screw: config.design.screwShankDiameterMm },
        }),
      );
    }
  }

  // ---- radiator attachment ------------------------------------------------------------
  const maxHeight = maxAssemblyHeightMm(config);
  const zoneProbe = (() => {
    const n =
      config.fans.populationMode === 'max'
        ? Math.max(1, selected.maxFanCount)
        : Math.max(1, config.fans.count);
    return Math.max(0, (config.radiator.coverageWidthMm - n * fan.sizeMm) / n);
  })();
  const cellExtra = usesSprings(config)
    ? cell.widthMm - (usesMagnets(config) ? pocket.bossWidthMm : 0)
    : 0;
  const magnetLimits = computeMagnetLimits(config, zoneProbe, cellExtra);
  const countExceedsMax =
    config.fans.populationMode !== 'max' &&
    config.fans.count > selected.maxFanCount &&
    selected.compatible;

  if (usesMagnets(config)) {
    if (config.attachment.magnetThicknessMm > magnetLimits.maxThicknessMm) {
      diagnostics.push(
        diag('magnet.thicknessTooLarge', 'error', 'layout', {
          parameter: 'attachment.magnetThicknessMm',
          params: { max: round2(magnetLimits.maxThicknessMm) },
        }),
      );
    }
    if (
      usesSideMagnets(config) &&
      config.attachment.magnetDiameterMm > magnetLimits.maxDiameterByPrintHeightMm
    ) {
      diagnostics.push(
        diag('magnet.diameterTooLargeForPrintHeight', 'error', 'layout', {
          parameter: 'attachment.magnetDiameterMm',
          params: { max: round2(Math.max(0, magnetLimits.maxDiameterByPrintHeightMm)) },
        }),
      );
    } else if (
      selected.compatible &&
      !countExceedsMax &&
      config.attachment.magnetDiameterMm > magnetLimits.maxDiameterByZoneMm
    ) {
      diagnostics.push(
        diag('magnet.diameterTooLargeForZone', 'error', 'layout', {
          parameter: 'attachment.magnetDiameterMm',
          params: { max: round2(Math.max(0, magnetLimits.maxDiameterByZoneMm)) },
        }),
      );
    }
  }
  if (usesUpMagnets(config)) {
    const top = upColumnTopZMm(config);
    if (top === null) {
      diagnostics.push(
        diag('magnet.upNeedsHeight', 'error', 'unsupported', {
          parameter: 'radiator.availableHeightMm',
        }),
      );
    } else {
      const floorZ = top - pocket.recessDepthMm - pocket.pocketDepthMm;
      if (floorZ < pocket.backingMm) {
        diagnostics.push(
          diag('magnet.upColumnTooLow', 'error', 'layout', {
            parameter: 'radiator.availableHeightMm',
            params: {
              needed: round2(
                pocket.recessDepthMm +
                  pocket.pocketDepthMm +
                  pocket.backingMm +
                  moduleOffsetZMm(config) +
                  0.0,
              ),
              available: round2(top),
            },
          }),
        );
      }
      if (!upColumnsFit(config))
        diagnostics.push(
          diag('magnet.upNoRoomInDepth', 'error', 'layout', {
            parameter: 'radiator.openingDepthMm',
          }),
        );
    }
  }
  if (config.attachment.magnetSitesPerModuleOverride !== null && usesMagnets(config)) {
    diagnostics.push(
      diag('magnet.overrideReducesSupport', 'info', 'layout', {
        parameter: 'attachment.magnetSitesPerModuleOverride',
      }),
    );
  }
  if (usesSprings(config) && estimate) {
    if (config.compliant.travelMm < config.compliant.preloadMm) {
      diagnostics.push(
        diag('spring.travelBelowPreload', 'error', 'layout', { parameter: 'compliant.travelMm' }),
      );
    }
    if (estimate.atTravel.strainPercent > WARN_STRAIN_PERCENT) {
      diagnostics.push(
        diag('spring.strainHigh', 'warning', 'layout', {
          parameter: 'compliant.armLengthMm',
          params: { strain: round2(estimate.atTravel.strainPercent), limit: WARN_STRAIN_PERCENT },
        }),
      );
    }
    diagnostics.push(diag('spring.estimateOnly', 'info', 'layout'));
  }
  if (method === 'clips') {
    const e = clipEstimate(config);
    if (e.strainPercent > WARN_STRAIN_PERCENT) {
      diagnostics.push(
        diag('clip.strainHigh', 'warning', 'layout', {
          params: { strain: round2(e.strainPercent), limit: WARN_STRAIN_PERCENT },
        }),
      );
    }
    if (clipDims(config).footprintXMm > cell.widthMm) {
      diagnostics.push(
        diag('clip.zoneTooNarrow', 'error', 'layout', {
          parameter: 'fanMounting.clipArmThicknessMm',
        }),
      );
    }
    if (config.fanMounting.clipArmLengthMm > D - 2 * (config.design.wallThicknessMm + 1)) {
      diagnostics.push(
        diag('clip.armTooLong', 'error', 'layout', { parameter: 'fanMounting.clipArmLengthMm' }),
      );
    }
  }
  if (config.connectors.enabled) {
    const c = config.connectors;
    if (c.tabTipWidthMm <= c.tabRootWidthMm) {
      diagnostics.push(
        diag('connector.notDovetail', 'error', 'layout', { parameter: 'connectors.tabTipWidthMm' }),
      );
    }
    if (c.tabTipWidthMm + 2 * c.clearancePerSideMm > D - 2 * (config.design.wallThicknessMm + 2)) {
      diagnostics.push(
        diag('connector.noRoomInDepth', 'error', 'layout', {
          parameter: 'connectors.tabTipWidthMm',
        }),
      );
    }
  }
  if (config.cable.mode !== 'none') {
    const [y0, y1] = cableBandY(config);
    if (y0 < 1 || y1 > D - 1)
      diagnostics.push(
        diag('cable.noRoom', 'error', 'layout', { parameter: 'cable.cableWidthMm' }),
      );
  }

  // ---- layout --------------------------------------------------------------------------
  let layout: Layout | null = null;
  const baseErrors = hasErrors(diagnostics) || hasErrors(selected.diagnostics);
  diagnostics.push(...selected.diagnostics);
  if (!selected.compatible && recommendedFanSizeMm !== null && !config.fans.custom.enabled) {
    diagnostics.push(
      diag('fan.suggestAlternative', 'info', 'layout', {
        parameter: 'fans.sizeMm',
        params: { suggested: recommendedFanSizeMm },
      }),
    );
  }
  if (countExceedsMax) {
    diagnostics.push(
      diag('layout.countExceedsMax', 'error', 'layout', {
        parameter: 'fans.count',
        params: { requested: config.fans.count, max: selected.maxFanCount },
      }),
    );
  } else if (!baseErrors && selected.compatible) {
    // Obstructions that touch the fan envelope forbid fan centres in an X interval.
    const [fz0, fz1] = fanZRangeMm(config);
    const offZ = moduleOffsetZMm(config);
    const cy = config.radiator.installClearancePerSideMm + D / 2;
    const forbidden: Array<[number, number]> = [];
    for (const o of config.radiator.obstructions) {
      const yHit = o.yStartMm < cy + fan.sizeMm / 2 && o.yStartMm + o.depthMm > cy - fan.sizeMm / 2;
      const zHit = o.zStartMm < fz1 + offZ && o.zStartMm + o.heightMm > fz0 + offZ;
      if (yHit && zHit)
        forbidden.push([o.xStartMm - fan.sizeMm / 2, o.xStartMm + o.widthMm + fan.sizeMm / 2]);
    }
    const outcome = solveLayout({
      coverageWidthMm: config.radiator.coverageWidthMm,
      fanSizeMm: fan.sizeMm,
      cellWidthMm: cell.reserveMm,
      maxModuleLengthMm: maxModuleLengthMm(config),
      population: {
        mode: config.fans.populationMode,
        count: config.fans.count,
        spacingMm: config.fans.spacingMm,
        emptySlots: config.fans.emptySlots,
      },
      forbiddenCenterIntervals: forbidden,
      connectors: config.connectors.enabled,
      sitesPerModuleOverride:
        usesMagnets(config) || usesSprings(config)
          ? config.attachment.magnetSitesPerModuleOverride
          : null,
    });
    if (outcome.ok) {
      layout = outcome.layout;
      for (const m of layout.modules) m.plan = planModule(config, fan, m);
      for (const m of layout.modules) {
        for (const box of m.plan.cutouts) {
          if (cutoutHitsSite(config, m, box)) {
            diagnostics.push(
              diag('obstruction.hitsMountingSite', 'error', 'layout', {
                parameter: 'radiator.obstructions',
                feature: `module-${m.index + 1}`,
              }),
            );
            break;
          }
        }
      }
      assignPartNames(layout.modules, config, fan);
    } else {
      diagnostics.push(diag(outcome.code, 'error', 'layout', { params: outcome.params }));
    }
  }

  // ---- print limits and the (optional) height hint -------------------------------------
  if (modHeight > config.printer.maxPrintHeightZMm) {
    diagnostics.push(
      diag('print.heightExceedsBuildVolume', 'error', 'layout', {
        parameter: 'printer.maxPrintHeightZMm',
        params: { required: round2(modHeight), available: config.printer.maxPrintHeightZMm },
      }),
    );
  }
  let heightHint: HeightHint | null = null;
  if (maxHeight !== null) {
    const protrusion = extent.heightMm - maxHeight;
    heightHint = { availableMm: maxHeight, assemblyMm: extent.heightMm, protrusionMm: protrusion };
    if (protrusion > 1e-6) {
      diagnostics.push(
        diag('height.sticksOut', 'warning', 'layout', {
          parameter: 'radiator.availableHeightMm',
          params: {
            amount: round2(protrusion),
            assembly: round2(extent.heightMm),
            available: round2(maxHeight),
          },
        }),
      );
    }
  }

  const valid = !hasErrors(diagnostics) && layout !== null;
  return {
    config,
    fan,
    pocket,
    spring,
    springEstimate: estimate,
    screw,
    cell,
    moduleHeightMm: modHeight,
    extent,
    assemblyHeightMm: extent.heightMm,
    heightHint,
    fanOptions,
    recommendedFanSizeMm,
    magnetLimits,
    layout: hasErrors(diagnostics) ? null : layout,
    diagnostics,
    valid,
  };
}

export { fanHoleOffsetsMm };
