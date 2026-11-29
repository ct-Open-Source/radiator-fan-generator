import type { GeneratorConfig } from '../config/types';
import type { Diagnostic } from '../domain/diagnostics';
import type { GeneratedPart } from '../geometry/generate';
import type { Solution } from '../solver/solve';

/** Messages between the UI thread and the geometry worker. Plain data only. */
export interface GenerateRequest {
  type: 'generate';
  /** Monotonic id; results for anything but the newest id are discarded by the client. */
  requestId: number;
  config: GeneratorConfig;
}

export type WorkerRequest = GenerateRequest;

export interface ProgressMessage {
  type: 'progress';
  requestId: number;
  stage: 'loading-kernel' | 'solving' | 'generating' | 'validating';
}

export interface ResultMessage {
  type: 'result';
  requestId: number;
  solution: Solution;
  parts: GeneratedPart[];
  calibration: GeneratedPart[];
  diagnostics: Diagnostic[];
  exportable: boolean;
  generator: string;
  durationMs: number;
}

export interface ErrorMessage {
  type: 'error';
  requestId: number;
  diagnostics: Diagnostic[];
  message: string;
}

export type WorkerResponse = ProgressMessage | ResultMessage | ErrorMessage;
