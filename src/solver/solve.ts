import type { GeneratorConfig } from '../config/types';
import { diag, hasErrors, type Diagnostic } from '../domain/diagnostics';
import { FAN_CATALOG, getFanDefinition, type FanDefinition } from '../domain/fans';
import {
  fanHoleOffsetsMm,
  maxAssemblyHeightMm,
  moduleDepthMm,
  screwPadRadiusMm,
  screwPadTopZMm,
} from './derived';
import {
  maxFanCountFor,
  minZoneWidthMm,
  printableLengthMm,
  solveLayout,
  type Layout,
} from './layout';
import {
  computeMagnetLimits,
  computeMagnetPocket,
  type MagnetLimits,
  type MagnetPocketDims,
} from './magnet';

/**
 * Pipeline stages 3-6 (docs/ARCHITECTURE.md): compatibility, layout, module boundaries.
 * Pure: no geometry kernel, no DOM. Safe to unit test and property test.
 */

export interface FanOption {
  sizeMm: number;
  compatible: boolean;
  maxFanCount: number;
  /** Height the fan + module would need (Z). */
  requiredHeightMm: number;
  /** Reasons the size is rejected (errors) or caveats (warnings). */
  diagnostics: Diagnostic[];
}

export interface Solution {
  config: GeneratorConfig;
  fan: FanDefinition;
  pocket: MagnetPocketDims;
  /** Tallest module feature above the plate underside (module frame). */
  moduleHeightMm: number;
  /** Fan thickness + module height: the Z the whole assembly occupies. */
  assemblyHeightMm: number;
  fanOptions: FanOption[];
  recommendedFanSizeMm: number | null;
  magnetLimits: MagnetLimits;
  layout: Layout | null;
  diagnostics: Diagnostic[];
  /** True only if a printable, valid layout exists. Export must be disabled otherwise. */
  valid: boolean;
}

/** Tallest feature above the plate underside (module frame). */
export function moduleHeightMm(config: GeneratorConfig): number {
  return Math.max(screwPadTopZMm(config), computeMagnetPocket(config).bossHeightMm);
}

function evaluateFan(config: GeneratorConfig, fan: FanDefinition): FanOption {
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

  const required = config.fans.thicknessMm + moduleHeightMm(config);
  const availableHeight = maxAssemblyHeightMm(config);
  if (required > availableHeight) {
    out.push(
      diag('fan.heightTooSmall', 'error', 'layout', {
        parameter: 'radiator.availableHeightMm',
        params: { ...f, required: round2(required), available: round2(availableHeight) },
      }),
    );
  }

  // Screw bosses must stay on the plate and clear of the airflow opening.
  const padR = screwPadRadiusMm(config);
  const offsets = fanHoleOffsetsMm(fan);
  const h = Math.abs(offsets[0]![0]);
  if (depth / 2 - h < padR) {
    out.push(diag('fan.screwPadOutsidePlate', 'error', 'layout', { params: f }));
  }
  if (Math.hypot(h, h) - padR < fan.airflowOpeningDiameterMm / 2) {
    out.push(diag('fan.screwPadHitsOpening', 'error', 'layout', { params: f }));
  }

  const zMin = minZoneWidthMm(config);
  const maxFanCount = maxFanCountFor(config.radiator.coverageWidthMm, fan.sizeMm, zMin);
  if (maxFanCount < 1) {
    out.push(
      diag('fan.noRoomAlongCoverage', 'error', 'layout', {
        parameter: 'radiator.coverageWidthMm',
        params: {
          ...f,
          required: round2(fan.sizeMm + zMin),
          available: config.radiator.coverageWidthMm,
        },
      }),
    );
  }

  // Print volume
  const print = printableLengthMm(config);
  if (depth > print.widthMm) {
    out.push(
      diag('print.depthExceedsBuildPlate', 'error', 'layout', {
        parameter: 'printer.buildPlateYMm',
        params: { required: round2(depth), available: round2(print.widthMm) },
      }),
    );
  }
  if (fan.sizeMm + zMin > print.lengthMm) {
    out.push(
      diag('print.pitchExceedsBuildPlate', 'error', 'layout', {
        parameter: 'printer.buildPlateXMm',
        params: { ...f, required: round2(fan.sizeMm + zMin), available: round2(print.lengthMm) },
      }),
    );
  }

  return {
    sizeMm: fan.sizeMm,
    compatible: !hasErrors(out) && maxFanCount >= 1,
    maxFanCount: hasErrors(out) ? 0 : maxFanCount,
    requiredHeightMm: required,
    diagnostics: out,
  };
}

const round2 = (v: number): number => Math.round(v * 100) / 100;

export function solve(config: GeneratorConfig): Solution {
  const fan = getFanDefinition(config.fans.sizeMm);
  if (!fan)
    throw new Error(
      `Fan size ${config.fans.sizeMm} is not in the catalog (config was not validated)`,
    );

  const diagnostics: Diagnostic[] = [];
  const pocket = computeMagnetPocket(config);
  const modHeight = moduleHeightMm(config);
  const assemblyHeightMm = config.fans.thicknessMm + modHeight;

  // Magnet limits are computed against the tallest boss the envelope allows and the zone width.
  const maxBossTop = maxAssemblyHeightMm(config) - config.fans.thicknessMm;
  const zMin = minZoneWidthMm(config);
  const fanOptions = FAN_CATALOG.map((f) => evaluateFan(config, f));
  const selectedOption = fanOptions.find((o) => o.sizeMm === fan.sizeMm)!;
  const compatibleSizes = fanOptions.filter((o) => o.compatible).map((o) => o.sizeMm);
  const recommendedFanSizeMm = compatibleSizes.length ? Math.max(...compatibleSizes) : null;

  // Zone width the layout would provide for the selected fan (for limit display).
  const probeCount =
    config.fans.populationMode === 'count'
      ? config.fans.count
      : Math.max(1, selectedOption.maxFanCount);
  const probeZone = config.radiator.coverageWidthMm / probeCount - fan.sizeMm;
  const magnetLimits = computeMagnetLimits(
    config,
    maxBossTop,
    Number.isFinite(probeZone) ? probeZone : Infinity,
  );

  // A too-large requested fan count is the root cause of a too-narrow zone; report it directly.
  const countExceedsMax =
    config.fans.populationMode === 'count' && config.fans.count > selectedOption.maxFanCount;

  if (config.attachment.magnetThicknessMm > magnetLimits.maxThicknessMm) {
    diagnostics.push(
      diag('magnet.thicknessTooLarge', 'error', 'layout', {
        parameter: 'attachment.magnetThicknessMm',
        params: { max: round2(magnetLimits.maxThicknessMm) },
      }),
    );
  }
  if (config.attachment.magnetDiameterMm > magnetLimits.maxDiameterByHeightMm) {
    diagnostics.push(
      diag('magnet.diameterTooLargeForHeight', 'error', 'layout', {
        parameter: 'attachment.magnetDiameterMm',
        params: { max: round2(Math.max(0, magnetLimits.maxDiameterByHeightMm)) },
      }),
    );
  } else if (
    selectedOption.compatible &&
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

  diagnostics.push(...selectedOption.diagnostics);
  if (!selectedOption.compatible && recommendedFanSizeMm !== null) {
    diagnostics.push(
      diag('fan.suggestAlternative', 'info', 'layout', {
        parameter: 'fans.sizeMm',
        params: { suggested: recommendedFanSizeMm },
      }),
    );
  }

  let layout: Layout | null = null;
  if (countExceedsMax && selectedOption.compatible) {
    diagnostics.push(
      diag('layout.countExceedsMax', 'error', 'layout', {
        parameter: 'fans.count',
        params: { requested: config.fans.count, max: selectedOption.maxFanCount },
      }),
    );
  }
  if (selectedOption.compatible && !hasErrors(diagnostics)) {
    const requested = config.fans.populationMode === 'max' ? 'max' : config.fans.count;
    {
      const print = printableLengthMm(config);
      layout = solveLayout(
        {
          coverageWidthMm: config.radiator.coverageWidthMm,
          fanSizeMm: fan.sizeMm,
          minZoneWidthMm: zMin,
          maxModuleLengthMm: print.lengthMm,
        },
        requested,
      );
      if (!layout) {
        diagnostics.push(diag('layout.failed', 'error', 'layout'));
      }
    }
  }

  if (moduleHeightMm(config) > config.printer.maxPrintHeightZMm) {
    diagnostics.push(
      diag('print.heightExceedsBuildVolume', 'error', 'layout', {
        parameter: 'printer.maxPrintHeightZMm',
        params: { required: round2(modHeight), available: config.printer.maxPrintHeightZMm },
      }),
    );
  }

  return {
    config,
    fan,
    pocket,
    moduleHeightMm: modHeight,
    assemblyHeightMm,
    fanOptions,
    recommendedFanSizeMm,
    magnetLimits,
    layout: hasErrors(diagnostics) ? null : layout,
    diagnostics,
    valid: !hasErrors(diagnostics) && layout !== null,
  };
}
