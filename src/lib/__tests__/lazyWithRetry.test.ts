import { describe, expect, it } from 'vitest';
import { isChunkLoadError } from '../lazyWithRetry';

describe('isChunkLoadError', () => {
  it('recognizes stale dynamic import failures across browsers', () => {
    expect(
      isChunkLoadError(new TypeError('Failed to fetch dynamically imported module: /assets/ProjectsRoom-old.js')),
    ).toBe(true);
    expect(isChunkLoadError(new Error('Importing a module script failed.'))).toBe(true);
    expect(isChunkLoadError(new Error('Loading chunk 4 failed.'))).toBe(true);
    expect(isChunkLoadError(new Error('Unable to preload CSS for /assets/app.css'))).toBe(true);
  });

  it('does not misclassify unrelated runtime errors as chunk failures', () => {
    expect(isChunkLoadError(new TypeError("Cannot read properties of undefined (reading 'slice')"))).toBe(
      false,
    );
    expect(isChunkLoadError(null)).toBe(false);
  });
});
