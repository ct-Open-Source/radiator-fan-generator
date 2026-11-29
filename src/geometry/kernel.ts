import Module, { type ManifoldToplevel } from 'manifold-3d';

/**
 * Manifold-3D loader and memory ownership helpers.
 *
 * WASM objects (Manifold, CrossSection) are NOT garbage collected. Every object
 * created during a generation run must be released with `delete()`. We do this with a
 * `Scope`: all intermediates are registered via `scope.track(...)` and released
 * together in a `finally`, so an exception can never leak WASM memory. Only plain
 * JS data (MeshData) may leave a scope.
 */

export type Kernel = ManifoldToplevel;

let cached: Promise<Kernel> | null = null;

/**
 * Load (once) and initialize the WASM module.
 * @param wasmUrl  URL of manifold.wasm. Required in the browser (resolved by Vite with the
 *                 correct base path); omit in Node, where the module locates its own file.
 */
export function loadKernel(wasmUrl?: string): Promise<Kernel> {
  if (!cached) {
    cached = (async () => {
      const kernel = await Module(wasmUrl ? { locateFile: () => wasmUrl } : undefined);
      kernel.setup();
      return kernel;
    })();
    // A failed load must be retryable, not cached forever.
    cached.catch(() => {
      cached = null;
    });
  }
  return cached;
}

interface Deletable {
  delete(): void;
}

export class Scope {
  private readonly owned: Deletable[] = [];

  track<T extends Deletable>(object: T): T {
    this.owned.push(object);
    return object;
  }

  get size(): number {
    return this.owned.length;
  }

  dispose(): void {
    for (const object of this.owned.splice(0)) {
      try {
        object.delete();
      } catch {
        // Already deleted (e.g. consumed by the kernel). Releasing twice is harmless to skip.
      }
    }
  }
}

/** Run `fn` with a fresh scope and always release everything it tracked. */
export function withScope<T>(fn: (scope: Scope) => T): T {
  const scope = new Scope();
  try {
    return fn(scope);
  } finally {
    scope.dispose();
  }
}
