import { LIMITS } from '../domain/constants';
import { diag } from '../domain/diagnostics';
import { parseConfigJson, type ParseResult } from './validate';
import type { GeneratorConfig } from './types';

/**
 * Local persistence and share links. Both are UNTRUSTED input: they go through the same
 * validation as an imported file. Nothing is ever sent to a server.
 */

export const STORAGE_KEY = 'radiator-fan-generator:config';
export const LANGUAGE_KEY = 'radiator-fan-generator:language';
export const SHARE_PARAM = 'c';

/** Minimal Storage subset so tests can inject a fake and failures can be simulated. */
export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export function loadStoredConfig(store: KeyValueStore | null): ParseResult | null {
  if (!store) return null;
  try {
    const text = store.getItem(STORAGE_KEY);
    return text === null ? null : parseConfigJson(text);
  } catch {
    return null; // storage blocked (private mode, disabled cookies): behave as if empty
  }
}

export function saveStoredConfig(store: KeyValueStore | null, config: GeneratorConfig): boolean {
  if (!store) return false;
  try {
    store.setItem(STORAGE_KEY, JSON.stringify(config));
    return true;
  } catch {
    return false; // quota exceeded or blocked; the app keeps working without persistence
  }
}

export function clearStoredConfig(store: KeyValueStore | null): boolean {
  if (!store) return false;
  try {
    store.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

// ---- share links -------------------------------------------------------------------

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(text: string): Uint8Array | null {
  if (!/^[A-Za-z0-9_-]*$/.test(text)) return null;
  const padded = text.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((text.length + 3) % 4);
  try {
    const binary = atob(padded);
    return Uint8Array.from(binary, (c) => c.charCodeAt(0));
  } catch {
    return null;
  }
}

export function encodeShareParameter(config: GeneratorConfig): string {
  return toBase64Url(new TextEncoder().encode(JSON.stringify(config)));
}

export function decodeShareParameter(value: string): ParseResult {
  // Reject oversized input BEFORE decoding so a huge URL cannot cost memory or time.
  if (value.length > Math.ceil((LIMITS.maxConfigBytes * 4) / 3) + 4) {
    return { config: null, diagnostics: [diag('input.tooLarge', 'error', 'input')] };
  }
  const bytes = fromBase64Url(value);
  if (!bytes) return { config: null, diagnostics: [diag('input.invalidJson', 'error', 'input')] };
  let text: string;
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return { config: null, diagnostics: [diag('input.invalidJson', 'error', 'input')] };
  }
  return parseConfigJson(text);
}

/** Build a share URL for the current page. The configuration lives in the URL FRAGMENT, which browsers never send to servers. */
export function buildShareUrl(pageUrl: string, config: GeneratorConfig): string {
  const url = new URL(pageUrl);
  url.hash = `${SHARE_PARAM}=${encodeShareParameter(config)}`;
  return url.toString();
}

export function readShareParameter(hash: string): string | null {
  const params = new URLSearchParams(hash.startsWith('#') ? hash.slice(1) : hash);
  return params.get(SHARE_PARAM);
}
