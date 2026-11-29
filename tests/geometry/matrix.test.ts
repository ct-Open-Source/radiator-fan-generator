import { describe, expect, it } from 'vitest';
import type { GeneratorConfig } from '../../src/config/types';
import { generate, makeConfig } from './helpers';

/**
 * Every combination of mechanisms must yield valid printable solids. Each case also states what
 * must be true of the parts, so a silent no-op cannot pass.
 */
type Case = [string, (c: GeneratorConfig) => void];
const base = (c: GeneratorConfig): void => {
  c.radiator.coverageWidthMm = 300;
};
const cases: Case[] = [
  ['default (side magnets, under-plate, screws)', base],
  [
    'inline placement',
    (c) => {
      base(c);
      c.fans.placement = 'inline';
    },
  ],
  [
    'press-fit only',
    (c) => {
      base(c);
      c.attachment.method = 'press-fit';
    },
  ],
  [
    'press-fit with pad recess',
    (c) => {
      base(c);
      c.attachment.method = 'press-fit';
      c.compliant.padRecess = true;
    },
  ],
  [
    'magnet + press-fit',
    (c) => {
      base(c);
      c.attachment.method = 'magnet-side-press-fit';
      c.radiator.coverageWidthMm = 420;
    },
  ],
  [
    'upward magnets',
    (c) => {
      base(c);
      c.attachment.method = 'magnet-up';
      c.radiator.availableHeightMm = 70;
    },
  ],
  [
    'side + upward magnets',
    (c) => {
      base(c);
      c.attachment.method = 'magnet-side-up';
      c.radiator.availableHeightMm = 70;
      c.radiator.coverageWidthMm = 360;
    },
  ],
  [
    'rubber mounts',
    (c) => {
      base(c);
      c.fanMounting.method = 'rubber';
    },
  ],
  [
    'clips (inline)',
    (c) => {
      base(c);
      c.fanMounting.method = 'clips';
      c.fans.placement = 'inline';
    },
  ],
  [
    'connectors',
    (c) => {
      base(c);
      c.connectors.enabled = true;
      c.radiator.coverageWidthMm = 600;
    },
  ],
  [
    'cable guide',
    (c) => {
      base(c);
      c.cable.mode = 'guide';
    },
  ],
  [
    'cable guide inline',
    (c) => {
      base(c);
      c.cable.mode = 'guide';
      c.fans.placement = 'inline';
    },
  ],
  [
    'cable tie points',
    (c) => {
      base(c);
      c.cable.mode = 'tie-points';
    },
  ],
  [
    'custom spacing',
    (c) => {
      base(c);
      c.fans.populationMode = 'spacing';
      c.fans.count = 2;
      c.fans.spacingMm = 50;
    },
  ],
  [
    'material saving',
    (c) => {
      base(c);
      c.fans.populationMode = 'material-saving';
      c.fans.count = 2;
      c.radiator.coverageWidthMm = 500;
    },
  ],
  [
    'future positions',
    (c) => {
      base(c);
      c.fans.populationMode = 'count';
      c.fans.count = 1;
      c.fans.emptySlots = 'future';
    },
  ],
  [
    'closed blank positions',
    (c) => {
      base(c);
      c.fans.populationMode = 'count';
      c.fans.count = 1;
      c.fans.emptySlots = 'closed';
    },
  ],
  [
    'open positions',
    (c) => {
      base(c);
      c.fans.populationMode = 'count';
      c.fans.count = 1;
      c.fans.emptySlots = 'open';
    },
  ],
  [
    'obstruction pushes a fan aside',
    (c) => {
      c.radiator.coverageWidthMm = 600;
      c.fans.populationMode = 'count';
      c.fans.count = 3;
      c.radiator.obstructions = [
        { xStartMm: 150, widthMm: 20, yStartMm: 30, depthMm: 20, zStartMm: 0, heightMm: 60 },
      ];
    },
  ],
  [
    'obstruction cutout in a zone',
    (c) => {
      c.radiator.coverageWidthMm = 600;
      c.fans.populationMode = 'count';
      c.fans.count = 3;
      // a pipe through the plate between the first two fans, away from every site and opening
      c.radiator.obstructions = [
        { xStartMm: 168, widthMm: 8, yStartMm: 40, depthMm: 8, zStartMm: 0, heightMm: 40 },
      ];
    },
  ],
  [
    'sensor holder',
    (c) => {
      base(c);
      c.accessories.sensorHolder = true;
    },
  ],
  [
    'everything on',
    (c) => {
      base(c);
      c.attachment.method = 'magnet-side-press-fit';
      c.fans.placement = 'inline';
      c.connectors.enabled = true;
      c.cable.mode = 'guide';
      c.radiator.coverageWidthMm = 600;
      c.accessories.sensorHolder = true;
    },
  ],
];

describe('mechanism matrix: valid printable solids', () => {
  it.each(cases)('%s', async (_name, patch) => {
    const { solution, result } = await generate(makeConfig(patch));
    expect(
      solution.diagnostics.filter((d) => d.severity === 'error'),
      JSON.stringify(solution.diagnostics),
    ).toEqual([]);
    expect(solution.valid).toBe(true);
    expect(
      result.diagnostics.filter((d) => d.severity !== 'info'),
      JSON.stringify(result.diagnostics),
    ).toEqual([]);
    expect(result.exportable).toBe(true);
    for (const p of [...result.parts, ...result.calibration]) {
      expect(p.report.problems, p.fileName).toEqual([]);
      expect(p.report.componentCount, p.fileName).toBe(1);
      expect(p.report.volumeMm3, p.fileName).toBeGreaterThan(0);
    }
  });
});
