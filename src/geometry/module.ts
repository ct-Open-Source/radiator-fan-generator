import type { Manifold } from 'manifold-3d';
import type { GeneratorConfig } from '../config/types';
import type { FanDefinition } from '../domain/fans';
import {
  fanHoleOffsetsMm,
  moduleDepthMm,
  screwPadRadiusMm,
  screwPadTopZMm,
  screwPilotDepthMm,
} from '../solver/derived';
import type { ModuleSpec } from '../solver/layout';
import type { MagnetPocketDims } from '../solver/magnet';
import { fanOpeningCutter, screwBoss, screwPilotCutter } from './features/fanMount';
import { magnetBoss, magnetPocketCutter, type PocketPlacement } from './features/magnetPocket';
import type { Kernel, Scope } from './kernel';

/**
 * Builds one printable module in its MODULE-LOCAL (= print) frame:
 *   x along the radiator, y across it, z = 0 on the plate underside (the print bed).
 * Every feature sits on the +z side of the plate, so the part prints without supports
 * except for the 45 degree roofs of the horizontal magnet pockets.
 *
 * Construction order: additive features first (plate, screw bosses, magnet bosses), then
 * all subtractive features (openings, pilot holes, pockets) in ONE difference.
 */
export function buildModule(
  kernel: Kernel,
  scope: Scope,
  config: GeneratorConfig,
  fan: FanDefinition,
  pocket: MagnetPocketDims,
  spec: ModuleSpec,
): Manifold {
  const { Manifold } = kernel;
  const d = config.design;
  const depth = moduleDepthMm(config);
  const t = d.plateThicknessMm;

  const additive: Manifold[] = [scope.track(Manifold.cube([spec.lengthMm, depth, t]))];
  const subtractive: Manifold[] = [];

  const padR = screwPadRadiusMm(config);
  const padTop = screwPadTopZMm(config);
  const pilotDepth = screwPilotDepthMm(config);

  for (const cx of spec.fanCentersLocalXMm) {
    const cy = depth / 2;
    subtractive.push(fanOpeningCutter(kernel, scope, fan.airflowOpeningDiameterMm, cx, cy, t));
    for (const [ox, oy] of fanHoleOffsetsMm(fan)) {
      additive.push(screwBoss(kernel, scope, padR, cx + ox, cy + oy, t, padTop));
      subtractive.push(
        screwPilotCutter(kernel, scope, d.screwPilotDiameterMm, cx + ox, cy + oy, pilotDepth),
      );
    }
  }

  for (const site of spec.magnetSitesLocalXMm) {
    for (const side of ['minusY', 'plusY'] as const) {
      const placement: PocketPlacement = {
        centerXMm: site,
        axisZMm: pocket.axisZMm,
        moduleDepthMm: depth,
        side,
      };
      additive.push(magnetBoss(kernel, scope, pocket, placement, t));
      subtractive.push(magnetPocketCutter(kernel, scope, pocket, d.teardropPockets, placement));
    }
  }

  const body = scope.track(Manifold.union(additive));
  const cutters = scope.track(Manifold.union(subtractive));
  return scope.track(body.subtract(cutters));
}
