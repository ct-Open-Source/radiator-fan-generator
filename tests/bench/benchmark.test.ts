import { describe, it } from 'vitest';
import { createDefaultConfig } from '../../src/config/defaults';
import type { GeneratorConfig } from '../../src/config/types';
import { generateParts } from '../../src/geometry/generate';
import { loadKernel } from '../../src/geometry/kernel';
import { solve } from '../../src/solver/solve';

/**
 * Generation benchmark (Node, single thread). Skipped unless BENCH=1:
 *   BENCH=1 npx vitest run tests/bench
 * It measures; it asserts nothing about speed. Browser (worker) timings differ; the UI shows
 * "Generated in N ms" for the real figure. Results are recorded in docs/VALIDATION.md.
 */
const cases: Array<[string, (c: GeneratorConfig) => void]> = [
  [
    'feature-rich: 600 mm, magnets + springs, inline, connectors, cable guide',
    (c) => {
      c.attachment.method = 'magnet-side-press-fit';
      c.fans.placement = 'inline';
      c.connectors.enabled = true;
      c.cable.mode = 'guide';
      c.accessories.sensorHolder = true;
    },
  ],
  [
    'small: 1 fan, 130 mm wide',
    (c) => {
      c.radiator.coverageWidthMm = 130;
    },
  ],
  ['medium: default (600 mm, 80 mm fans)', () => {}],
  [
    'large: 2400 mm, 40 mm fans, 10 mm magnets',
    (c) => {
      c.radiator.coverageWidthMm = 2400;
      c.radiator.openingDepthMm = 60;
      c.fans.sizeMm = 40;
      c.fans.thicknessMm = 20;
    },
  ],
];

describe.skipIf(!process.env['BENCH'])('benchmark', () => {
  it('measures solve + generate + validate', async () => {
    const kernel = await loadKernel();
    const rows: string[] = [
      '| case | fans | parts | triangles | solve ms | generate+validate ms (median of 5) |',
      '|---|---|---|---|---|---|',
    ];
    for (const [name, patch] of cases) {
      const config = createDefaultConfig();
      patch(config);
      const t0 = performance.now();
      const solution = solve(config);
      const solveMs = performance.now() - t0;
      const times: number[] = [];
      let result = generateParts(kernel, solution); // warm-up
      for (let i = 0; i < 5; i++) {
        const t = performance.now();
        result = generateParts(kernel, solution);
        times.push(performance.now() - t);
      }
      times.sort((a, b) => a - b);
      const tris = [...result.parts, ...result.calibration].reduce(
        (n, p) => n + p.report.triangleCount,
        0,
      );
      rows.push(
        `| ${name} | ${solution.layout?.fanCount ?? 0} | ${result.parts.length + result.calibration.length} | ${tris} | ${solveMs.toFixed(2)} | ${times[2]!.toFixed(0)} |`,
      );
    }
    process.stdout.write('\n' + rows.join('\n') + '\n');
  });
});
