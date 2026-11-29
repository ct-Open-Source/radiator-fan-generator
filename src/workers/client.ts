import type { GeneratorConfig } from '../config/types';
import type { ErrorMessage, ResultMessage, WorkerResponse } from './protocol';

export type GenerationOutcome =
  | { kind: 'result'; result: ResultMessage }
  | { kind: 'error'; error: ErrorMessage }
  | { kind: 'superseded' };

/**
 * UI-side handle to the geometry worker. Only the NEWEST request's outcome is delivered;
 * outcomes of older requests resolve as `superseded`, so stale geometry can never replace
 * newer geometry.
 */
export class GeneratorClient {
  private worker: Worker;
  private nextId = 0;
  private newestId = 0;
  private pending = new Map<number, (outcome: GenerationOutcome) => void>();
  onProgress: ((stage: string) => void) | null = null;
  onCrash: ((message: string) => void) | null = null;

  constructor() {
    this.worker = this.spawn();
  }

  private spawn(): Worker {
    const worker = new Worker(new URL('./generator.worker.ts', import.meta.url), {
      type: 'module',
    });
    worker.onmessage = (event: MessageEvent<WorkerResponse>) => this.handle(event.data);
    worker.onerror = (event) => {
      this.onCrash?.(event.message || 'worker error');
      this.failAll();
    };
    return worker;
  }

  private handle(message: WorkerResponse): void {
    if (message.type === 'progress') {
      if (message.requestId === this.newestId) this.onProgress?.(message.stage);
      return;
    }
    const resolve = this.pending.get(message.requestId);
    this.pending.delete(message.requestId);
    if (!resolve) return;
    if (message.requestId !== this.newestId) resolve({ kind: 'superseded' });
    else if (message.type === 'result') resolve({ kind: 'result', result: message });
    else resolve({ kind: 'error', error: message });
  }

  private failAll(): void {
    for (const [id, resolve] of this.pending) {
      resolve({ kind: 'superseded' });
      this.pending.delete(id);
    }
    // Replace a crashed worker so the next request can succeed (error recovery).
    this.worker.terminate();
    this.worker = this.spawn();
  }

  generate(config: GeneratorConfig): Promise<GenerationOutcome> {
    const requestId = ++this.nextId;
    this.newestId = requestId;
    // Anything older is now obsolete; resolve it immediately.
    for (const [id, resolve] of this.pending) {
      if (id < requestId) {
        resolve({ kind: 'superseded' });
        this.pending.delete(id);
      }
    }
    return new Promise((resolve) => {
      this.pending.set(requestId, resolve);
      this.worker.postMessage({ type: 'generate', requestId, config });
    });
  }

  dispose(): void {
    this.worker.terminate();
    this.failAllResolveOnly();
  }

  private failAllResolveOnly(): void {
    for (const [id, resolve] of this.pending) {
      resolve({ kind: 'superseded' });
      this.pending.delete(id);
    }
  }
}
