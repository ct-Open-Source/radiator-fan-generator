import { useEffect, useRef, useState } from 'react';
import type { GeneratorConfig } from '../config/types';
import { GeneratorClient } from '../workers/client';
import type { ResultMessage } from '../workers/protocol';

export const DEBOUNCE_MS = 250;

export interface GenerationState {
  /** 'generating' covers both the debounce wait and the worker run. */
  phase: 'idle' | 'generating' | 'ready' | 'error';
  stage: string | null;
  /** Latest successful result, even if outdated (shown dimmed). */
  result: ResultMessage | null;
  /** Key of the configuration `result` was generated from. */
  resultKey: string | null;
  errorMessage: string | null;
  workerCrashed: boolean;
}

interface Stored {
  result: ResultMessage | null;
  resultKey: string | null;
  errorKey: string | null;
  errorMessage: string | null;
  crashKey: string | null;
  stage: string | null;
}

/**
 * Debounced, versioned generation. The newest configuration always wins; an older result
 * can never overwrite a newer one (enforced by GeneratorClient). The previous valid result
 * stays available (stale) while new geometry is generated.
 *
 * `phase` is DERIVED from (current key, result key, error key) instead of being stored,
 * so it can never get out of sync with the configuration.
 */
export function useGeneration(config: GeneratorConfig | null, key: string | null): GenerationState {
  const [stored, setStored] = useState<Stored>({
    result: null,
    resultKey: null,
    errorKey: null,
    errorMessage: null,
    crashKey: null,
    stage: null,
  });
  const clientRef = useRef<GeneratorClient | null>(null);
  const keyRef = useRef<string | null>(key);

  useEffect(() => {
    keyRef.current = key;
  }, [key]);

  useEffect(() => {
    const client = new GeneratorClient();
    client.onProgress = (stage) => setStored((s) => ({ ...s, stage }));
    client.onCrash = () => setStored((s) => ({ ...s, crashKey: keyRef.current }));
    clientRef.current = client;
    return () => {
      client.dispose();
      clientRef.current = null;
    };
  }, []);

  useEffect(() => {
    const client = clientRef.current;
    if (!client || !config || !key) return;
    let cancelled = false;
    const timer = setTimeout(() => {
      void client.generate(config).then((outcome) => {
        if (cancelled || outcome.kind === 'superseded') return;
        if (outcome.kind === 'result') {
          setStored((s) => ({
            ...s,
            result: outcome.result,
            resultKey: key,
            errorKey: null,
            errorMessage: null,
            crashKey: null,
            stage: null,
          }));
        } else {
          setStored((s) => ({
            ...s,
            errorKey: key,
            errorMessage: outcome.error.message,
            stage: null,
          }));
        }
      });
    }, DEBOUNCE_MS);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [config, key]);

  const workerCrashed = stored.crashKey !== null && stored.crashKey === key;
  const hasError = key !== null && stored.errorKey === key;
  const current = key !== null && stored.resultKey === key;
  const phase: GenerationState['phase'] =
    key === null
      ? stored.result
        ? 'ready'
        : 'idle'
      : current
        ? 'ready'
        : hasError || workerCrashed
          ? 'error'
          : 'generating';
  return {
    phase,
    stage: phase === 'generating' ? stored.stage : null,
    result: stored.result,
    resultKey: stored.resultKey,
    errorMessage: hasError ? stored.errorMessage : null,
    workerCrashed,
  };
}
