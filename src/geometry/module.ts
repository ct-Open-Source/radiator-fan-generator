import type { Manifold } from 'manifold-3d';
import type { GeneratorConfig } from '../config/types';
import type { FanDefinition } from '../domain/fans';
import { clipDims, springDims, MIN_POST_WIDTH_MM } from '../solver/compliant';
import { cellSpec } from '../solver/cells';
import {
  fanHoleOffsetsMm,
  fanZRangeMm,
  moduleDepthMm,
  screwDims,
  screwsEnterFromTop,
  usesSideMagnets,
  usesUpMagnets,
} from '../solver/derived';
import { upColumnTopZMm } from '../solver/heights';
import type { ModuleSpec } from '../solver/layout';
import type { MagnetPocketDims } from '../solver/magnet';
import { upColumnYOffsetMm } from '../solver/plan';
import { buildArm, placeCanonical, type ArmSpec } from './features/compliantArm';
import { cableSlotCutters, guideRails } from './features/cable';
import { dovetailSocket, dovetailTab } from './features/dovetail';
import { countersunkHole, fanOpeningCutter, rubberHole } from './features/fanMount';
import {
  magnetBoss,
  magnetPocketCutter,
  upColumn,
  upPocketCutter,
  type PocketPlacement,
} from './features/magnetPocket';
import { effectiveCornerRadiusMm, plateSolid } from './features/plate';
import { box } from './features/primitives';
import type { Kernel, Scope } from './kernel';

/**
 * Builds one printable module in its MODULE-LOCAL (= print) frame:
 *   x along the radiator, y across it, z = 0 on the plate underside (the print bed).
 * Every feature rises in +z from the plate, so the part prints without supports except for the
 * 45 degree roofs of horizontal magnet pockets, the small cable-guide lips and the clip lips.
 *
 * Construction order matters:
 *   1. additive features (plate, bosses, columns, tab, rails)           -> one union
 *   2. ALL subtractive features (openings, holes, pockets, windows, slots, socket, chamfers)
 *   3. compliant arms are added AFTER their windows were cut (they touch the plate only at the post)
 *   4. obstruction cutouts last, so they also trim arms and bosses.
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
  const D = moduleDepthMm(config);
  const t = d.plateThicknessMm;
  const L = spec.lengthMm;
  const cell = cellSpec(config);
  const method = config.fanMounting.method;
  const fromTop = screwsEnterFromTop(config);

  // The corner radius must never reach into a mounting cell (see effectiveCornerRadiusMm).
  const cellLeftEdge = Math.min(L, ...spec.sitesLocalXMm.map((x) => x - cell.widthMm / 2));
  const cellRightGap = Math.min(L, ...spec.sitesLocalXMm.map((x) => L - (x + cell.widthMm / 2)));
  const radiusLeft = spec.freeLeft ? effectiveCornerRadiusMm(d.cornerRadiusMm, cellLeftEdge) : 0;
  const radiusRight = spec.freeRight ? effectiveCornerRadiusMm(d.cornerRadiusMm, cellRightGap) : 0;
  const additive: Manifold[] = [
    plateSolid(kernel, scope, {
      lengthMm: L,
      depthMm: D,
      thicknessMm: t,
      cornerRadiusLeftMm: radiusLeft,
      cornerRadiusRightMm: radiusRight,
      chamferMm: d.edgeChamferMm,
      bevelLeft: spec.freeLeft,
      bevelRight: spec.freeRight,
    }),
  ];
  const cuts: Manifold[] = [];
  const arms: Manifold[] = [];

  // ---- fan openings, screw / rubber holes, clips ---------------------------------------
  const screw = screwDims(config);
  const [, fanTop] = fanZRangeMm(config);
  const clip = clipDims(config);
  for (const slot of spec.slots) {
    if (slot.kind === 'closed') continue;
    const cx = slot.centerLocalXMm;
    cuts.push(fanOpeningCutter(kernel, scope, fan.airflowOpeningDiameterMm, cx, D / 2, t));
    if (method === 'screws' || method === 'rubber') {
      for (const [ox, oy] of fanHoleOffsetsMm(fan)) {
        cuts.push(
          method === 'screws'
            ? countersunkHole(kernel, scope, screw, cx + ox, D / 2 + oy, t, fromTop)
            : rubberHole(
                kernel,
                scope,
                config.fanMounting.rubberHoleDiameterMm,
                config.fanMounting.rubberNeckLengthMm,
                cx + ox,
                D / 2 + oy,
                t,
                fromTop,
              ),
        );
      }
    } else {
      const f = config.fanMounting;
      const pw = Math.max(MIN_POST_WIDTH_MM, 2 * f.clipArmThicknessMm);
      const armSpec: ArmSpec = {
        lengthMm: f.clipArmLengthMm,
        thicknessMm: f.clipArmThicknessMm,
        travelMm: f.clipTravelMm,
        heightMm: fanTop + clip.topAboveFanMm,
        postWidthMm: pw,
        rootFilletMm: Math.min(f.clipArmThicknessMm, 2),
        plateThicknessMm: t,
        lip: {
          lengthMm: Math.min(6, f.clipArmLengthMm / 2),
          depthMm: f.clipLipDepthMm,
          z0: fanTop,
          z1: fanTop + clip.lipHeightMm,
        },
        windowVMinMm: f.clipTravelMm - f.clipLipDepthMm - 0.3,
        postVMinMm: f.clipTravelMm,
        outerFillet: false,
      };
      const solids = buildArm(kernel, scope, armSpec);
      const oy = D / 2 - solids.totalLengthMm / 2;
      const gap = clip.gapMm;
      const tr = f.clipTravelMm;
      // right of the fan: contact side towards -x ; left of the fan: towards +x
      const xr = cx + fan.sizeMm / 2;
      const xl = cx - fan.sizeMm / 2;
      const right = { O: [xr + gap - tr, oy] as [number, number], V: [1, 0] as [number, number] };
      const left = { O: [xl - gap + tr, oy] as [number, number], V: [-1, 0] as [number, number] };
      for (const side of [right, left]) {
        cuts.push(placeCanonical(kernel, scope, solids.window, side.O, [0, 1], side.V));
        arms.push(placeCanonical(kernel, scope, solids.arm, side.O, [0, 1], side.V));
      }
    }
  }

  // ---- radiator attachment sites ---------------------------------------------------------
  const spring = springDims(config);
  const upTop = upColumnTopZMm(config);
  for (const site of spec.sitesLocalXMm) {
    const cellLeft = site - cell.widthMm / 2;
    for (const slot of cell.slots) {
      const cx = cellLeft + slot.centerOffsetMm;
      if (slot.kind === 'magnet') {
        if (usesSideMagnets(config)) {
          for (const side of ['minusY', 'plusY'] as const) {
            const placement: PocketPlacement = {
              centerXMm: cx,
              axisZMm: pocket.axisZMm,
              moduleDepthMm: D,
              side,
            };
            additive.push(magnetBoss(kernel, scope, pocket, placement, t));
            cuts.push(magnetPocketCutter(kernel, scope, pocket, d.teardropPockets, placement));
          }
        }
        if (usesUpMagnets(config) && upTop !== null) {
          for (const sgn of [-1, 1]) {
            const y = D / 2 + sgn * upColumnYOffsetMm(config);
            additive.push(upColumn(kernel, scope, pocket, cx, y, t, upTop));
            cuts.push(upPocketCutter(kernel, scope, pocket, cx, y, upTop));
          }
        }
      } else {
        const c = config.compliant;
        const armSpec: ArmSpec = {
          lengthMm: c.armLengthMm,
          thicknessMm: c.thicknessMm,
          travelMm: c.travelMm,
          heightMm: c.heightMm,
          postWidthMm: spring.postWidthMm,
          rootFilletMm: spring.rootFilletMm,
          plateThicknessMm: t,
          pad: {
            lengthMm: c.padLengthMm,
            protrusionMm: spring.padProtrusionMm,
            recessDepthMm: c.padRecess ? c.padRecessDepthMm : null,
          },
        };
        const solids = buildArm(kernel, scope, armSpec);
        const left = cx - slot.widthMm / 2;
        for (const side of ['minusY', 'plusY'] as const) {
          const [O, V] =
            side === 'minusY'
              ? ([
                  [left, 0],
                  [0, 1],
                ] as const)
              : ([
                  [left, D],
                  [0, -1],
                ] as const);
          cuts.push(
            placeCanonical(kernel, scope, solids.window, [O[0], O[1]], [1, 0], [V[0], V[1]]),
          );
          arms.push(placeCanonical(kernel, scope, solids.arm, [O[0], O[1]], [1, 0], [V[0], V[1]]));
        }
      }
    }
  }

  // ---- connectors, cable features, chamfers ---------------------------------------------
  if (spec.tabRight) additive.push(dovetailTab(kernel, scope, config.connectors, L, D, t));
  if (spec.socketLeft) cuts.push(dovetailSocket(kernel, scope, config.connectors, D, t));
  if (config.cable.mode === 'guide')
    additive.push(...guideRails(kernel, scope, config, spec.plan, t));
  if (config.cable.mode !== 'none')
    cuts.push(...cableSlotCutters(kernel, scope, config, spec.plan, t));

  // ---- combine -----------------------------------------------------------------------------
  let body = scope.track(Manifold.union(additive));
  if (cuts.length) body = scope.track(body.subtract(scope.track(Manifold.union(cuts))));
  if (arms.length) body = scope.track(Manifold.union([body, ...arms]));
  if (spec.plan.cutouts.length) {
    const boxes = spec.plan.cutouts.map((c) =>
      box(kernel, scope, c.x0, c.x1, c.y0, c.y1, c.z0, c.z1),
    );
    body = scope.track(body.subtract(scope.track(Manifold.union(boxes))));
  }
  return body;
}
