import type { GeneratorConfig } from '../config/types';
import { usesSideMagnets, usesSprings, usesUpMagnets } from './derived';
import type { Layout } from './layout';

/** Quantities derived from the layout. One source for geometry, BOM and the UI. */
export interface Counts {
  fans: number;
  futureOpenings: number;
  sites: number;
  /** Magnets (= cover discs). Each site carries two magnets per magnet orientation. */
  magnets: number;
  springArms: number;
  /** Fan mounting fasteners: 4 screws or rubber pins per installed fan. */
  fasteners: number;
}

export function countParts(config: GeneratorConfig, layout: Layout | null): Counts {
  if (!layout)
    return { fans: 0, futureOpenings: 0, sites: 0, magnets: 0, springArms: 0, fasteners: 0 };
  const sites = layout.modules.reduce((n, m) => n + m.sitesLocalXMm.length, 0);
  const orient = (usesSideMagnets(config) ? 1 : 0) + (usesUpMagnets(config) ? 1 : 0);
  const clips = config.fanMounting.method === 'clips';
  return {
    fans: layout.fanCount,
    futureOpenings: layout.modules.reduce(
      (n, m) => n + m.slots.filter((s) => s.kind === 'future').length,
      0,
    ),
    sites,
    magnets: sites * 2 * orient,
    springArms: usesSprings(config) ? sites * 2 : 0,
    fasteners: clips ? 0 : layout.fanCount * 4,
  };
}
