import type { EmptySlots, PopulationMode } from '../config/types';
import { LIMITS } from '../domain/constants';

/**
 * 1-D layout along X. Pure and deterministic.
 *
 * Vocabulary:
 *  - slot     : a fan position. kind `fan` (fan installed), `future` (opening + holes, fan can be added
 *               later), `closed` (plain plate), `open` (no plate at all; not part of any module).
 *  - gap      : the free space between neighbouring slot edges (or between a slot edge and the end of
 *               its covered interval). Modules are cut at gap midpoints, so every module end owns a
 *               half-gap that must be at least one site cell wide.
 *  - interval : a run of plate that is covered without interruption; split into modules that fit the
 *               printer. Several intervals exist with `open` slots or `material-saving`.
 *
 * Default (even) layout: n fans, pitch p = W / n, fan centres at (j + 1/2) * p. When obstructions
 * forbid some fan centres, an exact dynamic program finds the placement closest to the even one.
 * Tie-breaking is documented in docs/GEOMETRY.md (deterministic, no randomness).
 */

/** Proposed default: maximum spacing between magnet/spring sites along a module (not validated). */
export const MAGNET_SITE_MAX_SPACING_MM = 150;
/** Grid step of the obstruction-avoiding placement. */
const PLACEMENT_STEP_MM = 0.5;
const EPS = 1e-6;

/**
 * Layout coordinates are snapped to a 1 micrometre grid. Positions such as 133.33333333333334 and
 * 133.3333333333333 mean the same thing, but as boolean-operation inputs they create sub-nanometre
 * sliver triangles. Snapping makes logically equal values identical (see docs/GEOMETRY.md).
 */
export const LAYOUT_GRID_MM = 0.001;
export const snap = (v: number): number => Math.round(v / LAYOUT_GRID_MM) * LAYOUT_GRID_MM;

export interface SlotSpec {
  index: number;
  centerXMm: number;
  kind: 'fan' | 'future' | 'closed' | 'open';
}

/** Axis-aligned box in the MODULE frame. */
export interface Box3 {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  z0: number;
  z1: number;
}

/** Secondary features of one module, planned by `planModule` (pure, deterministic). */
export interface ModulePlan {
  /** Cable guide rail segments (x ranges, module-local). */
  cableSegmentsX: Array<[number, number]>;
  /** Centres of cable-tie slot pairs. */
  tieSlotsX: number[];
  /** Centres of plate slots that pass fan cables up to the guide (under-plate placement). */
  passageSlotsX: number[];
  /** Obstruction volumes subtracted from this module. */
  cutouts: Box3[];
}

export interface ModuleSlot {
  centerLocalXMm: number;
  kind: 'fan' | 'future' | 'closed';
}

export interface ModuleSpec {
  index: number;
  /** Position inside its covered interval. */
  role: 'single' | 'left' | 'center' | 'right';
  intervalIndex: number;
  /** Assembly X of the module's left end. */
  xStartMm: number;
  lengthMm: number;
  slots: ModuleSlot[];
  /** Fans (installed) in this module. */
  fanCount: number;
  /** Centres of all openings (installed fans and future positions), module-local X. */
  openingCentersLocalXMm: number[];
  /** Centres of installed fans only, module-local X. */
  fanCentersLocalXMm: number[];
  /** Site cell centres, module-local X. Each site has one mechanism set per side (+/-Y). */
  sitesLocalXMm: number[];
  /** Dovetail socket on the left end / tab on the right end (neighbour in the same interval). */
  socketLeft: boolean;
  tabRight: boolean;
  /** Outer corners are rounded where the plate end is free (no neighbour). */
  freeLeft: boolean;
  freeRight: boolean;
  plan: ModulePlan;
  /** Modules with equal keys are geometrically identical and share one STL. Set by `solve`. */
  partKey: string;
  /** Human-readable file stem, unique per distinct part. Set by `solve`. */
  fileStem: string;
}

export interface Layout {
  /** Installed fans. */
  fanCount: number;
  slotCount: number;
  maxFanCount: number;
  /** Mean centre-to-centre distance of neighbouring slots (coverage width / slots if one slot). */
  pitchMm: number;
  /** Smallest and largest gap between neighbouring slot edges (end regions count half). */
  minGapMm: number;
  maxGapMm: number;
  /** Alias of `minGapMm`, kept for the summary UI. */
  zoneWidthMm: number;
  cellWidthMm: number;
  moduleCount: number;
  maxFansPerModule: number;
  modules: ModuleSpec[];
  slots: SlotSpec[];
  intervals: Array<[number, number]>;
}

export interface LayoutInputs {
  coverageWidthMm: number;
  fanSizeMm: number;
  /** Width of one site cell: the minimum width of every half-gap that carries a site. */
  cellWidthMm: number;
  /** Largest module length (printer long side minus connector tab protrusion). */
  maxModuleLengthMm: number;
  population: {
    mode: PopulationMode;
    count: number;
    spacingMm: number;
    emptySlots: EmptySlots;
  };
  /** Open intervals of X in which a fan centre must not lie (derived from obstructions). */
  forbiddenCenterIntervals: ReadonlyArray<readonly [number, number]>;
  connectors: boolean;
  sitesPerModuleOverride: number | null;
}

export type LayoutOutcome =
  | { ok: true; layout: Layout }
  | { ok: false; code: string; params?: Record<string, string | number> };

const fail = (code: string, params?: Record<string, string | number>): LayoutOutcome => ({
  ok: false,
  code,
  params,
});

/** Maximum number of fans with an even layout: p = W/n >= S + 2*cell  =>  n <= W / (S + 2*cell). */
export function maxFanCountFor(
  coverageWidthMm: number,
  fanSizeMm: number,
  cellWidthMm: number,
): number {
  const n = Math.floor((coverageWidthMm + 1e-9) / (fanSizeMm + 2 * cellWidthMm));
  return Math.max(0, Math.min(LIMITS.maxFans, n));
}

/** Maximum number of fans for an explicit edge-to-edge gap `g` (end regions >= one cell). */
export function maxFanCountForSpacing(
  coverageWidthMm: number,
  fanSizeMm: number,
  cellWidthMm: number,
  gapMm: number,
): number {
  const n = Math.floor((coverageWidthMm - 2 * cellWidthMm + gapMm + 1e-9) / (fanSizeMm + gapMm));
  return Math.max(0, Math.min(LIMITS.maxFans, n));
}

const isForbidden = (x: number, intervals: LayoutInputs['forbiddenCenterIntervals']): boolean =>
  intervals.some(([a, b]) => x > a + EPS && x < b - EPS);

/**
 * Place `n` fan centres as close as possible (least squares) to `target`, on a 0.5 mm grid,
 * keeping centre distance >= minDistance, ends >= endMargin, and avoiding forbidden intervals.
 * Exact dynamic program with prefix minima: O(n * grid). Returns null if infeasible.
 */
export function placeAvoiding(
  target: readonly number[],
  coverageWidthMm: number,
  minDistanceMm: number,
  endMarginMm: number,
  forbidden: LayoutInputs['forbiddenCenterIntervals'],
): number[] | null {
  const n = target.length;
  const step = PLACEMENT_STEP_MM;
  const grid = Math.floor(coverageWidthMm / step) + 1;
  const dist = Math.ceil(minDistanceMm / step - 1e-9);
  const allowed = new Uint8Array(grid);
  for (let g = 0; g < grid; g++) {
    const x = g * step;
    allowed[g] =
      x >= endMarginMm - EPS &&
      x <= coverageWidthMm - endMarginMm + EPS &&
      !isForbidden(x, forbidden)
        ? 1
        : 0;
  }
  const back: Int32Array[] = [];
  let prev = new Float64Array(grid).fill(Infinity);
  for (let i = 0; i < n; i++) {
    const cur = new Float64Array(grid).fill(Infinity);
    const pointer = new Int32Array(grid).fill(-1);
    if (i === 0) {
      for (let g = 0; g < grid; g++) if (allowed[g]) cur[g] = (g * step - target[0]!) ** 2;
    } else {
      // prefix minimum (value + argmin) of `prev`
      const prefMin = new Float64Array(grid);
      const prefArg = new Int32Array(grid);
      let best = Infinity;
      let arg = -1;
      for (let g = 0; g < grid; g++) {
        if (prev[g]! < best) {
          best = prev[g]!;
          arg = g;
        }
        prefMin[g] = best;
        prefArg[g] = arg;
      }
      for (let g = dist; g < grid; g++) {
        if (!allowed[g]) continue;
        const m = prefMin[g - dist]!;
        if (m === Infinity) continue;
        cur[g] = m + (g * step - target[i]!) ** 2;
        pointer[g] = prefArg[g - dist]!;
      }
    }
    back.push(pointer);
    prev = cur;
  }
  let bestG = -1;
  let bestV = Infinity;
  for (let g = 0; g < grid; g++) {
    if (prev[g]! < bestV) {
      bestV = prev[g]!;
      bestG = g;
    }
  }
  if (bestG < 0) return null;
  const out = new Array<number>(n);
  let g = bestG;
  for (let i = n - 1; i >= 0; i--) {
    out[i] = g * step;
    g = back[i]![g]!;
  }
  return out;
}

interface Interval {
  start: number;
  end: number;
  slotIndexes: number[];
}

/**
 * Covered intervals for an irregular slot layout (obstruction-aware or custom placement). The plate
 * reaches `reachMm` beyond the outer edge of a fan group; a gap wider than `bridgeMm` is NOT bridged:
 * the plate ends there and a new interval begins, so the span beside an obstruction stays open
 * (and modules stay short) instead of becoming a long plain plate.
 */
function irregularIntervals(
  slots: readonly SlotSpec[],
  fanSize: number,
  reachMm: number,
  bridgeMm: number,
  coverageWidthMm: number,
): Interval[] {
  const intervals: Interval[] = [];
  let group: number[] = [];
  const flush = (): void => {
    if (!group.length) return;
    const first = slots[group[0]!]!;
    const last = slots[group[group.length - 1]!]!;
    intervals.push({
      start: Math.max(0, first.centerXMm - fanSize / 2 - reachMm),
      end: Math.min(coverageWidthMm, last.centerXMm + fanSize / 2 + reachMm),
      slotIndexes: [...group],
    });
    group = [];
  };
  for (let i = 0; i < slots.length; i++) {
    if (i > 0) {
      const gap = slots[i]!.centerXMm - slots[i - 1]!.centerXMm - fanSize;
      if (gap > bridgeMm) flush();
    }
    group.push(i);
  }
  flush();
  return intervals;
}

function evenCenters(coverageWidthMm: number, n: number): number[] {
  return Array.from({ length: n }, (_, i) => ((i + 0.5) * coverageWidthMm) / n);
}

/** Pick `count` of `total` indexes spread as evenly as possible (deterministic). */
function spreadIndexes(total: number, count: number): number[] {
  if (count >= total) return Array.from({ length: total }, (_, i) => i);
  return Array.from({ length: count }, (_, j) =>
    Math.min(total - 1, Math.round(((j + 0.5) * total) / count - 0.5)),
  );
}

/** Choose which candidate site positions carry a site. */
function selectSites(
  candidates: ReadonlyArray<{ x: number; end: boolean }>,
  override: number | null,
): number[] {
  const n = candidates.length;
  if (override !== null) {
    const picks =
      override >= n
        ? candidates.map((_, i) => i)
        : override === 1
          ? [Math.floor((n - 1) / 2)]
          : spreadIndexes(n, override).map((_, j) => Math.round((j * (n - 1)) / (override - 1)));
    return [...new Set(picks)].sort((a, b) => a - b).map((i) => candidates[i]!.x);
  }
  const chosen: number[] = [candidates[0]!.x];
  let last = candidates[0]!.x;
  for (let i = 1; i < n - 1; i++) {
    const next = candidates[i + 1]!.x;
    if (next - last > MAGNET_SITE_MAX_SPACING_MM) {
      chosen.push(candidates[i]!.x);
      last = candidates[i]!.x;
    }
  }
  if (n > 1) chosen.push(candidates[n - 1]!.x);
  return chosen;
}

export function solveLayout(inputs: LayoutInputs): LayoutOutcome {
  const W = inputs.coverageWidthMm;
  const S = inputs.fanSizeMm;
  const cell = inputs.cellWidthMm;
  const pop = inputs.population;
  const nMax = maxFanCountFor(W, S, cell);
  if (nMax < 1) return fail('fan.noRoomAlongCoverage');

  // ---- 1. slot positions --------------------------------------------------------------
  let slots: SlotSpec[] = [];
  let intervals: Interval[] = [];

  const fanCount = pop.mode === 'max' ? nMax : Math.max(1, pop.count);

  if (pop.mode === 'spacing') {
    const gap = pop.spacingMm;
    if (gap < 2 * cell - EPS)
      return fail('layout.spacingTooSmall', { min: Math.ceil(2 * cell * 100) / 100 });
    const nSp = maxFanCountForSpacing(W, S, cell, gap);
    if (nSp < 1) return fail('fan.noRoomAlongCoverage');
    if (fanCount > nSp) return fail('layout.countExceedsMax', { requested: fanCount, max: nSp });
    const margin = (W - fanCount * S - (fanCount - 1) * gap) / 2;
    let centers = Array.from({ length: fanCount }, (_, i) => margin + S / 2 + i * (S + gap));
    let adjusted = false;
    if (centers.some((c) => isForbidden(c, inputs.forbiddenCenterIntervals))) {
      const placed = placeAvoiding(
        centers,
        W,
        S + gap,
        cell + S / 2,
        inputs.forbiddenCenterIntervals,
      );
      if (!placed) return fail('layout.obstructionConflict');
      centers = placed;
      adjusted = true;
    }
    slots = centers.map((c, i) => ({ index: i, centerXMm: c, kind: 'fan' }));
    // The plate extends only about half a gap beyond the outer fans (at least one site cell), not over
    // the whole leftover width: that keeps the end modules short and saves material.
    const reach = Math.max(cell, gap / 2);
    intervals = adjusted
      ? irregularIntervals(slots, S, reach, 2 * reach + gap, W)
      : [
          {
            start: Math.max(0, centers[0]! - S / 2 - reach),
            end: Math.min(W, centers[centers.length - 1]! + S / 2 + reach),
            slotIndexes: slots.map((s) => s.index),
          },
        ];
  } else if (pop.emptySlots !== 'none' && pop.mode === 'count' && fanCount < nMax) {
    // Slot grid at the maximum count; installed fans spread over the allowed slots.
    const p = W / nMax;
    const grid = evenCenters(W, nMax);
    const allowedIdx = grid
      .map((c, i) => (isForbidden(c, inputs.forbiddenCenterIntervals) ? -1 : i))
      .filter((i) => i >= 0);
    if (allowedIdx.length < fanCount) return fail('layout.obstructionConflict');
    const chosen = new Set(spreadIndexes(allowedIdx.length, fanCount).map((j) => allowedIdx[j]!));
    slots = grid.map((c, i) => {
      if (chosen.has(i)) return { index: i, centerXMm: c, kind: 'fan' as const };
      const blocked = isForbidden(c, inputs.forbiddenCenterIntervals);
      const kind =
        pop.emptySlots === 'open'
          ? 'open'
          : blocked
            ? 'closed'
            : pop.emptySlots === 'closed'
              ? 'closed'
              : 'future';
      return { index: i, centerXMm: c, kind };
    });
    let run: number[] = [];
    const flush = () => {
      if (run.length)
        intervals.push({
          start: run[0]! * p,
          end: (run[run.length - 1]! + 1) * p,
          slotIndexes: [...run],
        });
      run = [];
    };
    for (const s of slots) {
      if (s.kind === 'open') flush();
      else run.push(s.index);
    }
    flush();
    if (intervals.length === 0) return fail('layout.noRoom');
  } else {
    if (fanCount > nMax) return fail('layout.countExceedsMax', { requested: fanCount, max: nMax });
    let centers = evenCenters(W, fanCount);
    let adjusted = false;
    if (centers.some((c) => isForbidden(c, inputs.forbiddenCenterIntervals))) {
      const placed = placeAvoiding(
        centers,
        W,
        S + 2 * cell,
        cell + S / 2,
        inputs.forbiddenCenterIntervals,
      );
      if (!placed) return fail('layout.obstructionConflict');
      centers = placed;
      adjusted = true;
    }
    slots = centers.map((c, i) => ({ index: i, centerXMm: c, kind: 'fan' }));
    if (pop.mode === 'material-saving') {
      const merged: Interval[] = [];
      for (const s of slots) {
        const a = Math.max(0, s.centerXMm - S / 2 - cell);
        const b = Math.min(W, s.centerXMm + S / 2 + cell);
        const lastI = merged[merged.length - 1];
        if (lastI && a <= lastI.end + EPS) {
          lastI.end = b;
          lastI.slotIndexes.push(s.index);
        } else merged.push({ start: a, end: b, slotIndexes: [s.index] });
      }
      intervals = merged;
    } else if (adjusted) {
      // Fans were moved around obstructions: the nominal even gap sets how far the plate reaches.
      const nominalGap = Math.max(2 * cell, W / fanCount - S);
      const reach = nominalGap / 2;
      intervals = irregularIntervals(slots, S, reach, 2 * reach + nominalGap, W);
    } else {
      intervals = [{ start: 0, end: W, slotIndexes: slots.map((s) => s.index) }];
    }
  }

  // ---- 2. modules per interval --------------------------------------------------------
  const modules: ModuleSpec[] = [];
  for (let ii = 0; ii < intervals.length; ii++) {
    const iv = intervals[ii]!;
    const list = iv.slotIndexes.map((i) => slots[i]!);
    const m = list.length;
    const left = (k: number): number => list[k]!.centerXMm - S / 2;
    const right = (k: number): number => list[k]!.centerXMm + S / 2;
    const boundary = (k: number): number =>
      k === 0 ? iv.start : k === m ? iv.end : (right(k - 1) + left(k)) / 2;

    // DP over cut points: minimise module count, then the sum of squared lengths.
    const best: Array<{ count: number; sq: number; from: number } | undefined> = new Array(m + 1);
    best[0] = { count: 0, sq: 0, from: -1 };
    for (let j = 1; j <= m; j++) {
      for (let i = 0; i < j; i++) {
        const prev = best[i];
        if (!prev) continue;
        const len = boundary(j) - boundary(i);
        if (len > inputs.maxModuleLengthMm + EPS) continue;
        const cand = { count: prev.count + 1, sq: prev.sq + len * len, from: i };
        const cur = best[j];
        if (!cur || cand.count < cur.count || (cand.count === cur.count && cand.sq < cur.sq - EPS))
          best[j] = cand;
      }
    }
    if (!best[m])
      return fail('print.pitchExceedsBuildPlate', {
        required: Math.ceil((S + 2 * cell) * 100) / 100,
        available: Math.floor(inputs.maxModuleLengthMm * 100) / 100,
      });
    const cuts: number[] = [];
    for (let j = m; j > 0; j = best[j]!.from) cuts.unshift(j);
    cuts.unshift(0);

    for (let c = 0; c < cuts.length - 1; c++) {
      const a = cuts[c]!;
      const b = cuts[c + 1]!;
      const x0 = snap(boundary(a));
      const x1 = snap(boundary(b));
      const mod = list.slice(a, b);
      const wl = left(a) - x0;
      const wr = x1 - right(b - 1);
      const candidates: Array<{ x: number; end: boolean }> = [];
      if (wl >= cell - EPS) candidates.push({ x: wl / 2, end: true });
      for (let k = a + 1; k < b; k++) {
        const gap = left(k) - right(k - 1);
        if (gap >= cell - EPS)
          candidates.push({ x: (right(k - 1) + left(k)) / 2 - x0, end: false });
      }
      if (wr >= cell - EPS) candidates.push({ x: x1 - x0 - wr / 2, end: true });
      if (candidates.length === 0) return fail('layout.noSiteFits');
      const sites = selectSites(candidates, inputs.sitesPerModuleOverride).map(snap);
      const isFirst = c === 0;
      const isLast = c === cuts.length - 2;
      const slotsLocal: ModuleSlot[] = mod.map((s) => ({
        centerLocalXMm: snap(s.centerXMm - x0),
        kind: s.kind as 'fan' | 'future' | 'closed',
      }));
      modules.push({
        index: modules.length,
        role: isFirst && isLast ? 'single' : isFirst ? 'left' : isLast ? 'right' : 'center',
        intervalIndex: ii,
        xStartMm: x0,
        lengthMm: snap(x1 - x0),
        slots: slotsLocal,
        fanCount: slotsLocal.filter((s) => s.kind === 'fan').length,
        openingCentersLocalXMm: slotsLocal
          .filter((s) => s.kind !== 'closed')
          .map((s) => s.centerLocalXMm),
        fanCentersLocalXMm: slotsLocal.filter((s) => s.kind === 'fan').map((s) => s.centerLocalXMm),
        sitesLocalXMm: sites,
        socketLeft: inputs.connectors && !isFirst,
        tabRight: inputs.connectors && !isLast,
        freeLeft: isFirst || !inputs.connectors,
        freeRight: isLast || !inputs.connectors,
        plan: { cableSegmentsX: [], tieSlotsX: [], passageSlotsX: [], cutouts: [] },
        partKey: '',
        fileStem: '',
      });
    }
  }
  if (modules.length > LIMITS.maxModules)
    return fail('layout.tooManyModules', { max: LIMITS.maxModules });

  // ---- 3. summary numbers -------------------------------------------------------------
  const visible = slots.filter((s) => s.kind !== 'open');
  const gaps: number[] = [];
  for (const iv of intervals) {
    const list = iv.slotIndexes.map((i) => slots[i]!);
    gaps.push(list[0]!.centerXMm - S / 2 - iv.start);
    for (let k = 1; k < list.length; k++)
      gaps.push(list[k]!.centerXMm - list[k - 1]!.centerXMm - S);
    gaps.push(iv.end - (list[list.length - 1]!.centerXMm + S / 2));
  }
  const centers = visible.map((s) => s.centerXMm);
  const pitchMm =
    centers.length > 1 ? (centers[centers.length - 1]! - centers[0]!) / (centers.length - 1) : W;
  const minGap = Math.min(...gaps);
  return {
    ok: true,
    layout: {
      fanCount: slots.filter((s) => s.kind === 'fan').length,
      slotCount: visible.length,
      maxFanCount: nMax,
      pitchMm,
      minGapMm: minGap,
      maxGapMm: Math.max(...gaps),
      zoneWidthMm: minGap,
      cellWidthMm: cell,
      moduleCount: modules.length,
      maxFansPerModule: Math.max(...modules.map((md) => md.fanCount)),
      modules,
      slots,
      intervals: intervals.map((iv) => [iv.start, iv.end] as [number, number]),
    },
  };
}
