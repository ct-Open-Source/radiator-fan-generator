import { describe, expect, it } from 'vitest';
import { createDefaultConfig } from '../../src/config/defaults';
import {
  STORAGE_KEY,
  buildShareUrl,
  clearStoredConfig,
  decodeShareParameter,
  encodeShareParameter,
  loadStoredConfig,
  readShareParameter,
  saveStoredConfig,
  type KeyValueStore,
} from '../../src/config/persistence';

function fakeStore(
  initial: Record<string, string> = {},
): KeyValueStore & { data: Record<string, string> } {
  const data = { ...initial };
  return {
    data,
    getItem: (k) => data[k] ?? null,
    setItem: (k, v) => void (data[k] = v),
    removeItem: (k) => void delete data[k],
  };
}

describe('local persistence (REQ-CFG-005)', () => {
  it('round-trips the configuration', () => {
    const store = fakeStore();
    const config = createDefaultConfig();
    config.radiator.openingDepthMm = 77;
    expect(saveStoredConfig(store, config)).toBe(true);
    expect(loadStoredConfig(store)?.config).toEqual(config);
  });

  it('can be cleared', () => {
    const store = fakeStore();
    saveStoredConfig(store, createDefaultConfig());
    expect(clearStoredConfig(store)).toBe(true);
    expect(store.data[STORAGE_KEY]).toBeUndefined();
    expect(loadStoredConfig(store)).toBeNull();
  });

  it('treats corrupted stored data as invalid, never as trusted', () => {
    const result = loadStoredConfig(
      fakeStore({ [STORAGE_KEY]: '{"schemaVersion":1,"radiator":{"openingDepthMm":-5}}' }),
    );
    expect(result?.config).toBeNull();
  });

  it('survives a blocked or full storage', () => {
    const throwing: KeyValueStore = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('quota');
      },
      removeItem: () => {
        throw new Error('blocked');
      },
    };
    expect(loadStoredConfig(throwing)).toBeNull();
    expect(saveStoredConfig(throwing, createDefaultConfig())).toBe(false);
    expect(clearStoredConfig(throwing)).toBe(false);
    expect(loadStoredConfig(null)).toBeNull();
  });
});

describe('share links (REQ-CFG-006)', () => {
  it('round-trips through the URL fragment', () => {
    const config = createDefaultConfig();
    config.fans.sizeMm = 60;
    const url = buildShareUrl('https://example.org/radiator-fan-generator/', config);
    expect(url).toContain('#c=');
    const hash = new URL(url).hash;
    expect(decodeShareParameter(readShareParameter(hash)!).config).toEqual(config);
  });

  it.each([['!!!'], ['abc$'], ['%%%'], ['A'.repeat(200_000)], ['e30'], ['_-_-']])(
    'rejects malformed or hostile parameter %#',
    (value) => {
      expect(decodeShareParameter(value).config).toBeNull();
    },
  );

  it('rejects valid base64 that is not a configuration', () => {
    const hostile = encodeShareParameter({ __proto__: null, evil: 1 } as never);
    expect(decodeShareParameter(hostile).config).toBeNull();
  });

  it('reads nothing when the parameter is absent', () => {
    expect(readShareParameter('')).toBeNull();
    expect(readShareParameter('#other=1')).toBeNull();
  });
});
