import { lazy, type ComponentType } from 'react';

const RELOAD_FLAG_KEY = 'vb_chunk_reload_attempted';

const CHUNK_ERROR_PATTERNS = [
  'failed to fetch dynamically imported module',
  'importing a module script failed',
  'error loading dynamically imported module',
  'loading chunk',
  'unable to preload css',
];

export function isChunkLoadError(error: unknown): boolean {
  const message =
    error instanceof Error
      ? `${error.name}: ${error.message}`
      : typeof error === 'string'
        ? error
        : '';
  const lower = message.toLowerCase();
  return CHUNK_ERROR_PATTERNS.some((pattern) => lower.includes(pattern));
}

export function clearChunkReloadFlag(): void {
  try {
    window.sessionStorage.removeItem(RELOAD_FLAG_KEY);
  } catch {
    // Ignore storage access errors
  }
}

export function tryOnceReloadForStaleChunk(): boolean {
  try {
    if (window.sessionStorage.getItem(RELOAD_FLAG_KEY) === '1') {
      return false;
    }
    window.sessionStorage.setItem(RELOAD_FLAG_KEY, '1');
    window.location.reload();
    return true;
  } catch {
    return false;
  }
}

/**
 * Wraps React.lazy so tabs left open across a rebuild transparently reload
 * once to grab the latest hashed chunk manifest instead of crashing into
 * a generic error boundary.
 */
export function lazyWithRetry<T extends ComponentType<any>>(
  factory: () => Promise<{ default: T }>,
) {
  return lazy(async () => {
    try {
      const mod = await factory();
      clearChunkReloadFlag();
      return mod;
    } catch (error) {
      if (isChunkLoadError(error) && tryOnceReloadForStaleChunk()) {
        // Keep Suspense mounted briefly while the browser navigates to the fresh build.
        return new Promise<{ default: T }>(() => {});
      }
      throw error;
    }
  });
}
