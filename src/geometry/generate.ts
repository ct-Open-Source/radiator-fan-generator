import type { Manifold } from 'manifold-3d';
import type { GeneratorConfig } from '../config/types';
import { diag, type Diagnostic } from '../domain/diagnostics';
import { NUMERICAL } from '../domain/constants';
import { writeBinaryStl } from '../export/stl';
import { validateBinaryStl, type StlReport } from '../export/validateStl';
import { usesMagnets, usesSprings } from '../solver/derived';
import { countParts } from '../solver/counts';
import { printableLengthMm, type Solution } from '../solver/solve';
import {
  connectorTest,
  coverRecessTest,
  fastenerHoleTest,
  fitSlice,
  magnetPocketTest,
  springTest,
} from './calibration';
import { blankingPlug, sensorHolder } from './extras';
import { coverDisc } from './features/magnetPocket';
import { withScope, type Kernel, type Scope } from './kernel';
import {
  boundingBox,
  fixCollinearTriangles,
  meshFromManifold,
  type BoundingBox,
  type MeshData,
} from './mesh';
import { buildModule } from './module';

export type PartKind = 'module' | 'cover' | 'plug' | 'accessory' | 'calibration';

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

export const GENERATOR_NAME = 'radiator-fan-generator 0.2.0';

function round(v: number): string {
  return String(Math.round(v * 100) / 100).replace('.', 'p');
}

export class GeometryError extends Error {}

function build(scope: Scope, make: (scope: Scope) => Manifold, label: string): MeshData {
  const solid = make(scope);
  if (solid.status() !== 'NoError' || solid.isEmpty()) {
    throw new GeometryError(`${label}: kernel status ${solid.status()}`);
  }
  // Clean up zero-area triangles and edge-only contacts before meshing (see NUMERICAL).
  const clean = scope.track(solid.simplify(NUMERICAL.simplifyToleranceMm));
  // Zero-area collinear triangles (legitimate in a boolean result) are removed by edge flips.
  return fixCollinearTriangles(meshFromManifold(clean)).mesh;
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
  const sorted = [...byKey.entries()].sort(([, a], [, b]) =>
    a.spec.fileStem.localeCompare(b.spec.fileStem),
  );

  for (const [key, { spec, quantity }] of sorted) {
    const mesh = withScope((scope) =>
      build(scope, (s) => buildModule(kernel, s, config, fan, pocket, spec), `module ${key}`),
    );
    parts.push(
      finalizePart(key, 'module', `${spec.fileStem}.stl`, quantity, mesh, config, diagnostics),
    );
  }

  const counts = countParts(config, layout);
  if (counts.magnets > 0) {
    const mesh = withScope((scope) => meshFromManifold(coverDisc(kernel, scope, pocket)));
    parts.push(
      finalizePart(
        'magnet-cover',
        'cover',
        `magnet-cover-${round(config.attachment.magnetDiameterMm)}mm.stl`,
        counts.magnets,
        mesh,
        config,
        diagnostics,
      ),
    );
  }
  if (counts.futureOpenings > 0) {
    const mesh = withScope((scope) =>
      build(scope, (s) => blankingPlug(kernel, s, config, fan), 'blanking plug'),
    );
    parts.push(
      finalizePart(
        'blanking-plug',
        'plug',
        `blanking-plug-${round(fan.airflowOpeningDiameterMm)}mm.stl`,
        counts.futureOpenings,
        mesh,
        config,
        diagnostics,
      ),
    );
  }
  if (config.accessories.sensorHolder) {
    const mesh = withScope((scope) =>
      build(scope, (s) => sensorHolder(kernel, s, config), 'sensor holder'),
    );
    parts.push(
      finalizePart(
        'sensor-holder',
        'accessory',
        `sensor-holder-${round(config.accessories.sensorDiameterMm)}mm.stl`,
        1,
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
  const jobs: Array<{ id: string; fileName: string; build: (scope: Scope) => Manifold }> = [];
  if (usesMagnets(config)) {
    jobs.push({
      id: 'calibration-magnet-pocket',
      fileName: 'calibration-magnet-pocket.stl',
      build: (s) => magnetPocketTest(kernel, s, config),
    });
    jobs.push({
      id: 'calibration-cover-recess',
      fileName: 'calibration-cover-recess.stl',
      build: (s) => coverRecessTest(kernel, s, config),
    });
  }
  if (config.fanMounting.method !== 'clips') {
    jobs.push({
      id: 'calibration-fastener-hole',
      fileName: 'calibration-fastener-hole.stl',
      build: (s) => fastenerHoleTest(kernel, s, config),
    });
  }
  if (usesSprings(config)) {
    jobs.push({
      id: 'calibration-spring',
      fileName: 'calibration-spring.stl',
      build: (s) => springTest(kernel, s, config),
    });
  }
  if (config.connectors.enabled && layout.moduleCount > 1) {
    jobs.push({
      id: 'calibration-connector-tab',
      fileName: 'calibration-connector-tab.stl',
      build: (s) => connectorTest(kernel, s, config, true),
    });
    jobs.push({
      id: 'calibration-connector-socket',
      fileName: 'calibration-connector-socket.stl',
      build: (s) => connectorTest(kernel, s, config, false),
    });
  }
  jobs.push({
    id: 'calibration-fit-slice',
    fileName: 'calibration-fit-slice.stl',
    build: (s) => fitSlice(kernel, s, config, fan, pocket, spec),
  });

  const out: GeneratedPart[] = [];
  for (const job of jobs) {
    const local: Diagnostic[] = [];
    try {
      const mesh = withScope((scope) => build(scope, job.build, job.id));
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
