import { describe, expect, it } from 'vitest';
import {
  SHADER_EFFECT_META,
  SHADER_PRESETS,
  hasAnyActiveShader,
  normalizeShaderSettings,
} from '../shaderSettings';

describe('WebGL shader pipeline settings invariants', () => {
  it('defines all 8 continuous shader passes plus ACES filmic tone mapping', () => {
    expect(SHADER_EFFECT_META).toHaveLength(8);
    expect(SHADER_PRESETS.raw.acesToneMapping).toBe(false);
    expect(SHADER_PRESETS.balanced.acesToneMapping).toBe(true);
    expect(SHADER_PRESETS.cinematic.acesToneMapping).toBe(true);
  });

  it('zeroes every effect on raw preset and intensifies on cinematic', () => {
    expect(hasAnyActiveShader(SHADER_PRESETS.raw)).toBe(false);
    expect(hasAnyActiveShader(SHADER_PRESETS.balanced)).toBe(true);
    expect(hasAnyActiveShader(SHADER_PRESETS.cinematic)).toBe(true);

    for (const meta of SHADER_EFFECT_META) {
      expect(SHADER_PRESETS.raw[meta.key]).toBe(0);
      expect(SHADER_PRESETS.cinematic[meta.key]).toBeGreaterThan(
        SHADER_PRESETS.balanced[meta.key],
      );
      expect(SHADER_PRESETS.cinematic[meta.key]).toBeLessThanOrEqual(1);
    }
  });

  it('clamps invalid or out-of-range settings cleanly', () => {
    const clean = normalizeShaderSettings({
      normalMapping: 5,
      volumetricFog: -2,
      roughnessMap: Number.NaN,
      preset: 'custom',
    });
    expect(clean.normalMapping).toBe(1);
    expect(clean.volumetricFog).toBe(0);
    expect(clean.roughnessMap).toBe(0);
    expect(clean.preset).toBe('custom');
  });
});
