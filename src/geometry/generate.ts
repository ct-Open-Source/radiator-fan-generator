import type { GeneratorConfig } from '../config/types';
import { diag, type Diagnostic } from '../domain/diagnostics';
import { NUMERICAL } from '../domain/constants';
import { writeBinaryStl } from '../export/stl';
import { validateBinaryStl, type StlReport } from '../export/validateStl';
import { printableLengthMm } from '../solver/layout';
import type { Solution } from '../solver/solve';
import { moduleDepthMm } from '../solver/derived';
import { coverDisc } from './features/magnetPocket';
import type { Manifold } from 'manifold-3d';
import { withScope, type Kernel, type Scope } from './kernel';
import { boundingBox, meshFromManifold, type BoundingBox, type MeshData } from './mesh';
import { buildModule } from './module';
import { coverRecessTest, fitSlice, magnetPocketTest, screwPilotTest } from './calibration';

export type PartKind = 'module' | 'cover' | 'calibration';

export interface GeneratedPart {
  /** Stable identifier shared by identical parts (== ModuleSpec.partKey for modules). */
  id: string;
  kind: PartKind;
  /** Suggested STL file name. */
  fileName: string;
  /** Number of identical copies needed. The STL is exported once. */
  quantity: number;
  /** Mesh in the part's print frame (z = 0 on the bed). Millimetres. */
  mesh: MeshData;
  /** Binary STL bytes, already validated. */
  stl: Uint8Array;
  report: StlReport;
  bbox: BoundingBox;
  volumeMm3: number;
}

export interface GenerationResult {
  parts: GeneratedPart[];
  /** Small test prints built from the same configuration; each one is optional. */
  calibration: GeneratedPart[];
  diagnostics: Diagnostic[];
  /** False if any part failed validation; export must then be disabled. */
  exportable: boolean;
  /** Version stamp written into STL headers. */
  generator: string;
}

export const GENERATOR_NAME = 'radiator-fan-generator 0.1.0';

function round(v: number): string {
  return String(Math.round(v * 100) / 100).replace('.', 'p');
}

export function moduleFileName(fanCount: number, fanSizeMm: number): string {
  return `module-${fanCount}fan${fanCount > 1 ? 's' : ''}-${fanSizeMm}mm.stl`;
}

/**
 * Pipeline stages 7-11: generate solids, validate, serialize, re-validate the bytes.
 * Throws only for programmer errors; geometry problems are returned as diagnostics.
 */
export function generateParts(kernel: Kernel, solution: Solution): GenerationResult {
  const diagnostics: Diagnostic[] = [];
  const parts: GeneratedPart[] = [];
  const { layout, config, fan, pocket } = solution;
  if (!solution.valid || !layout) {
    return {
      parts,
      calibration: [],
      diagnostics: [diag('geometry.notGenerated', 'error', 'geometry')],
      exportable: false,
      generator: GENERATOR_NAME,
    };
  }

  // Identical modules are generated once; quantity is tracked.
  const byKey = new Map<string, { spec: (typeof layout.modules)[number]; quantity: number }>();
  for (const m of layout.modules) {
    const entry = byKey.get(m.partKey);
    if (entry) entry.quantity++;
    else byKey.set(m.partKey, { spec: m, quantity: 1 });
  }
  const sorted = [...byKey.entries()].sort(([a], [b]) => a.localeCompare(b)); // deterministic order

  for (const [key, { spec, quantity }] of sorted) {
    const mesh = withScope((scope) => {
      const solid = buildModule(kernel, scope, config, fan, pocket, spec);
      if (solid.status() !== 'NoError' || solid.isEmpty()) {
        throw new GeometryError(`module ${key}: kernel status ${solid.status()}`);
      }
      return meshFromManifold(solid);
    });
    parts.push(
      finalizePart(
        key,
        'module',
        moduleFileName(spec.fanCount, fan.sizeMm),
        quantity,
        mesh,
        config,
        diagnostics,
      ),
    );
  }

  const siteCount = layout.modules.reduce((n, m) => n + m.magnetSitesLocalXMm.length, 0);
  if (siteCount > 0) {
    const mesh = withScope((scope) => meshFromManifold(coverDisc(kernel, scope, pocket)));
    parts.push(
      finalizePart(
        'magnet-cover',
        'cover',
        `magnet-cover-${round(config.attachment.magnetDiameterMm)}mm.stl`,
        siteCount * 2,
        mesh,
        config,
        diagnostics,
      ),
    );
  }

  const calibration = generateCalibration(kernel, solution, diagnostics);

  return {
    parts,
    calibration,
    diagnostics,
    exportable: !diagnostics.some((d) => d.severity === 'error'),
    generator: GENERATOR_NAME,
  };
}

export class GeometryError extends Error {}

function finalizePart(
  id: string,
  kind: PartKind,
  fileName: string,
  quantity: number,
  mesh: MeshData,
  config: GeneratorConfig,
  diagnostics: Diagnostic[],
): GeneratedPart {
  const stl = writeBinaryStl(mesh, `${GENERATOR_NAME} | ${fileName} | units: mm`);
  const report = validateBinaryStl(stl); // validate the SERIALIZED bytes, not the in-memory mesh
  const bbox = boundingBox(mesh);
  if (!report.valid) {
    diagnostics.push(
      diag('export.invalidMesh', 'error', 'export', {
        feature: fileName,
        params: { problems: report.problems.join('; ') },
      }),
    );
  }
  if (report.componentCount !== 1) {
    diagnostics.push(
      diag('export.disconnectedParts', 'error', 'export', {
        feature: fileName,
        params: { count: report.componentCount },
      }),
    );
  }
  // The part must start on the bed and fit the usable build volume in its print orientation.
  const size = [
    bbox.max[0] - bbox.min[0],
    bbox.max[1] - bbox.min[1],
    bbox.max[2] - bbox.min[2],
  ] as const;
  const print = printableLengthMm(config);
  const longest = Math.max(size[0], size[1]);
  const shortest = Math.min(size[0], size[1]);
  if (
    longest > print.lengthMm + NUMERICAL.lengthEpsilonMm ||
    shortest > print.widthMm + NUMERICAL.lengthEpsilonMm ||
    size[2] > config.printer.maxPrintHeightZMm + NUMERICAL.lengthEpsilonMm
  ) {
    diagnostics.push(diag('export.exceedsBuildVolume', 'error', 'export', { feature: fileName }));
  }
  return { id, kind, fileName, quantity, mesh, stl, report, bbox, volumeMm3: report.volumeMm3 };
}

/** Expected module bounding box in the print frame, from the design values. */
export function expectedModuleSizeMm(
  config: GeneratorConfig,
  lengthMm: number,
  heightMm: number,
): [number, number, number] {
  return [lengthMm, moduleDepthMm(config), heightMm];
}

/**
 * Calibration parts are optional helpers: a failure is reported as a WARNING and the
 * affected part is left out (never exported invalid); it must not block the main export.
 */
function generateCalibration(
  kernel: Kernel,
  solution: Solution,
  diagnostics: Diagnostic[],
): GeneratedPart[] {
  const { layout, config, fan, pocket } = solution;
  if (!layout) return [];
  const spec = layout.modules[0]!;
  const jobs: Array<{ id: string; fileName: string; build: (scope: Scope) => Manifold }> = [
    {
      id: 'calibration-magnet-pocket',
      fileName: 'calibration-magnet-pocket.stl',
      build: (s) => magnetPocketTest(kernel, s, config),
    },
    {
      id: 'calibration-cover-recess',
      fileName: 'calibration-cover-recess.stl',
      build: (s) => coverRecessTest(kernel, s, config),
    },
    {
      id: 'calibration-screw-pilot',
      fileName: 'calibration-screw-pilot.stl',
      build: (s) => screwPilotTest(kernel, s, config),
    },
    {
      id: 'calibration-fit-slice',
      fileName: 'calibration-fit-slice.stl',
      build: (s) => fitSlice(kernel, s, config, fan, pocket, spec, layout.zoneWidthMm),
    },
  ];
  const out: GeneratedPart[] = [];
  for (const job of jobs) {
    const local: Diagnostic[] = [];
    try {
      const mesh = withScope((scope) => {
        const solid = job.build(scope);
        if (solid.status() !== 'NoError' || solid.isEmpty()) {
          throw new GeometryError(`${job.id}: kernel status ${solid.status()}`);
        }
        return meshFromManifold(solid);
      });
      const part = finalizePart(job.id, 'calibration', job.fileName, 1, mesh, config, local);
      if (local.length === 0) out.push(part);
    } catch (error) {
      if (!(error instanceof GeometryError)) throw error;
      local.push(diag('geometry.kernelFailure', 'error', 'geometry', { feature: job.fileName }));
    }
    for (const d of local) {
      diagnostics.push(
        diag('export.calibrationSkipped', 'warning', 'export', {
          feature: job.fileName,
          params: { code: d.code },
        }),
      );
    }
  }
  return out;
}
