/// <reference lib="webworker" />
import wasmUrl from 'manifold-3d/manifold.wasm?url';
import { diag } from '../domain/diagnostics';
import { generateParts } from '../geometry/generate';
import { loadKernel } from '../geometry/kernel';
import { solve } from '../solver/solve';
import type { WorkerRequest, WorkerResponse } from './protocol';

/**
 * Geometry worker. Generation is synchronous WASM work that cannot be interrupted, so
 * cancellation is implemented as SUPERSESSION: while a job runs, newer requests only
 * replace the single "latest" slot; once the job ends, only that latest request runs.
 */
const scope = self as unknown as DedicatedWorkerGlobalScope;
let latest: WorkerRequest | null = null;
let running = false;

const post = (message: WorkerResponse, transfer: Transferable[] = []): void =>
  scope.postMessage(message, transfer);

scope.onmessage = (event: MessageEvent<WorkerRequest>) => {
  latest = event.data;
  if (!running) void drain();
};

async function drain(): Promise<void> {
  running = true;
  try {
    while (latest) {
      const job = latest;
      latest = null;
      // Yield so messages queued while we were busy can supersede this job.
      await new Promise((resolve) => setTimeout(resolve, 0));
      if (latest) continue;
      await run(job);
    }
  } finally {
    running = false;
  }
}

async function run(job: WorkerRequest): Promise<void> {
  const started = performance.now();
  try {
    post({ type: 'progress', requestId: job.requestId, stage: 'loading-kernel' });
    const kernel = await loadKernel(wasmUrl);
    post({ type: 'progress', requestId: job.requestId, stage: 'solving' });
    const solution = solve(job.config);
    post({ type: 'progress', requestId: job.requestId, stage: 'generating' });
    const result = generateParts(kernel, solution);
    const transfer: Transferable[] = [];
    for (const part of [...result.parts, ...result.calibration]) {
      transfer.push(part.mesh.positions.buffer, part.mesh.indices.buffer, part.stl.buffer);
    }
    post(
      {
        type: 'result',
        requestId: job.requestId,
        solution,
        parts: result.parts,
        calibration: result.calibration,
        diagnostics: [...solution.diagnostics, ...result.diagnostics],
        exportable: solution.valid && result.exportable,
        generator: result.generator,
        durationMs: performance.now() - started,
      },
      transfer,
    );
  } catch (error) {
    post({
      type: 'error',
      requestId: job.requestId,
      message: error instanceof Error ? error.message : String(error),
      diagnostics: [diag('geometry.kernelFailure', 'error', 'geometry')],
    });
  }
}
