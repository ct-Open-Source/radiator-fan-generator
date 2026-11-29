import { useCallback, useEffect, useMemo, useState } from 'react';
import { createDefaultConfig } from '../config/defaults';
import {
  LANGUAGE_KEY,
  clearStoredConfig,
  decodeShareParameter,
  loadStoredConfig,
  readShareParameter,
  saveStoredConfig,
  type KeyValueStore,
} from '../config/persistence';
import type { GeneratorConfig } from '../config/types';
import { parseConfig, type ParseResult } from '../config/validate';
import type { Diagnostic } from '../domain/diagnostics';
import { LANGUAGES, detectLanguage, type Language } from '../i18n';

function safeStorage(): KeyValueStore | null {
  try {
    return window.localStorage;
  } catch {
    return null; // access itself can throw when storage is blocked
  }
}

export interface InitialState {
  config: GeneratorConfig;
  notices: Diagnostic[];
}

/**
 * Share link beats stored settings, which beat defaults. Everything is validated.
 * An invalid share link is reported (never silently ignored) and the app falls back to the
 * stored settings or defaults.
 */
export function readInitialConfig(): InitialState {
  const notices: Diagnostic[] = [];
  const shared = readShareParameter(window.location.hash);
  if (shared !== null) {
    const result = decodeShareParameter(shared);
    if (result.config) return { config: result.config, notices };
    notices.push(...result.diagnostics.filter((d) => d.severity === 'error'));
  }
  const stored = loadStoredConfig(safeStorage());
  if (stored?.config) return { config: stored.config, notices };
  return { config: createDefaultConfig(), notices };
}

export type Section = keyof Omit<GeneratorConfig, 'schemaVersion'>;

export interface ConfigApi {
  /** What the form shows. May be temporarily out of range while the user is typing. */
  draft: GeneratorConfig;
  /** The validated configuration, or null if the draft has errors. */
  validated: GeneratorConfig | null;
  validation: ParseResult;
  /** Stable key identifying the validated configuration (for staleness checks). */
  key: string | null;
  setField: <S extends Section, K extends keyof GeneratorConfig[S]>(
    section: S,
    field: K,
    value: GeneratorConfig[S][K],
  ) => void;
  /** Immutably set a nested value by dotted path, e.g. `compliant.preloadMm` or `radiator.obstructions.0.xStartMm`. */
  setPath: (path: string, value: unknown) => void;
  replace: (config: GeneratorConfig) => void;
  reset: () => void;
  clearStored: () => boolean;
}

export function useConfig(initial: GeneratorConfig): ConfigApi {
  const [draft, setDraft] = useState<GeneratorConfig>(initial);
  const validation = useMemo(() => parseConfig(JSON.parse(JSON.stringify(draft))), [draft]);
  const key = useMemo(
    () => (validation.config ? JSON.stringify(validation.config) : null),
    [validation.config],
  );
  // Keep object identity stable while the content is unchanged (avoids needless regeneration).
  const validated = useMemo(() => (key ? (JSON.parse(key) as GeneratorConfig) : null), [key]);

  useEffect(() => {
    if (validated) saveStoredConfig(safeStorage(), validated);
  }, [validated]);

  const setField = useCallback<ConfigApi['setField']>((section, field, value) => {
    setDraft((previous) => ({ ...previous, [section]: { ...previous[section], [field]: value } }));
  }, []);
  const setPath = useCallback<ConfigApi['setPath']>((path, value) => {
    setDraft((previous) => setIn(previous, path.split('.'), value) as GeneratorConfig);
  }, []);
  const replace = useCallback((config: GeneratorConfig) => setDraft(config), []);
  const reset = useCallback(() => setDraft(createDefaultConfig()), []);
  const clearStored = useCallback(() => clearStoredConfig(safeStorage()), []);

  return { draft, validated, validation, key, setField, setPath, replace, reset, clearStored };
}

export function useLanguage(): [Language, (language: Language) => void] {
  const [language, setLanguageState] = useState<Language>(() => {
    try {
      const stored = window.localStorage.getItem(LANGUAGE_KEY);
      if (stored && (LANGUAGES as readonly string[]).includes(stored)) return stored as Language;
    } catch {
      // storage blocked: fall through to browser language
    }
    return detectLanguage(navigator.language);
  });
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);
  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next);
    try {
      window.localStorage.setItem(LANGUAGE_KEY, next);
    } catch {
      // not persisting the language is acceptable
    }
  }, []);
  return [language, setLanguage];
}

/** Immutable nested update. Only used with paths built by our own form code. */
function setIn(target: unknown, parts: string[], value: unknown): unknown {
  const [head, ...rest] = parts;
  if (head === undefined) return value;
  if (Array.isArray(target)) {
    const copy = [...target];
    const index = Number(head);
    copy[index] = setIn(copy[index], rest, value);
    return copy;
  }
  const obj = (target ?? {}) as Record<string, unknown>;
  return { ...obj, [head]: setIn(obj[head], rest, value) };
}
