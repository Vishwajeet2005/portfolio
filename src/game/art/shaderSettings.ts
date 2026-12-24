export type ShaderPreset = 'raw' | 'balanced' | 'cinematic';

export type ShaderEffectKey =
  | 'proceduralNoise'
  | 'normalMapping'
  | 'roughnessMap'
  | 'ambientOcclusion'
  | 'softShadow'
  | 'planarReflection'
  | 'fresnelRim'
  | 'volumetricFog'
  | 'acesToneMapping';

export interface ShaderSettings {
  preset: ShaderPreset | 'custom';
  proceduralNoise: number;
  normalMapping: number;
  roughnessMap: number;
  ambientOcclusion: number;
  softShadow: number;
  planarReflection: number;
  fresnelRim: number;
  volumetricFog: number;
  acesToneMapping: boolean;
}

export interface ShaderEffectMeta {
  key: Exclude<ShaderEffectKey, 'acesToneMapping'>;
  label: string;
  hint: string;
}

export const SHADER_EFFECT_META: ShaderEffectMeta[] = [
  { key: 'proceduralNoise', label: 'Procedural Noise', hint: 'Animated fBm grain & mist' },
  { key: 'normalMapping', label: 'Normal Mapping', hint: 'Sobel surface lighting & cursor lamp' },
  { key: 'roughnessMap', label: 'Roughness Map', hint: 'Glossy glass/brass vs matte wood' },
  { key: 'ambientOcclusion', label: 'Ambient Occlusion', hint: 'Multi-tap contact crevice depth' },
  { key: 'softShadow', label: 'Soft Dir. Shadow', hint: 'Sun/moon penumbra marching' },
  { key: 'planarReflection', label: 'Planar Reflection', hint: 'Dewy path & polished floor sheen' },
  { key: 'fresnelRim', label: 'Fresnel Rim Light', hint: 'Grazing sky & lantern edge glow' },
  { key: 'volumetricFog', label: 'Volumetric Fog', hint: 'Drifting mist & diagonal light shafts' },
];

export const SHADER_PRESETS: Record<ShaderPreset, ShaderSettings> = {
  raw: {
    preset: 'raw',
    proceduralNoise: 0,
    normalMapping: 0,
    roughnessMap: 0,
    ambientOcclusion: 0,
    softShadow: 0,
    planarReflection: 0,
    fresnelRim: 0,
    volumetricFog: 0,
    acesToneMapping: false,
  },
  balanced: {
    preset: 'balanced',
    proceduralNoise: 0.35,
    normalMapping: 0.55,
    roughnessMap: 0.55,
    ambientOcclusion: 0.48,
    softShadow: 0.42,
    planarReflection: 0.45,
    fresnelRim: 0.48,
    volumetricFog: 0.45,
    acesToneMapping: true,
  },
  cinematic: {
    preset: 'cinematic',
    proceduralNoise: 0.65,
    normalMapping: 0.9,
    roughnessMap: 0.85,
    ambientOcclusion: 0.78,
    softShadow: 0.72,
    planarReflection: 0.8,
    fresnelRim: 0.85,
    volumetricFog: 0.82,
    acesToneMapping: true,
  },
};

const STORAGE_KEY = 'vb_shader_fx_v1';

export function clampUnit(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(1, n));
}

export function normalizeShaderSettings(raw: Partial<ShaderSettings>): ShaderSettings {
  const base = SHADER_PRESETS.balanced;
  return {
    preset:
      raw.preset === 'raw' ||
      raw.preset === 'balanced' ||
      raw.preset === 'cinematic' ||
      raw.preset === 'custom'
        ? raw.preset
        : base.preset,
    proceduralNoise: clampUnit(raw.proceduralNoise ?? base.proceduralNoise),
    normalMapping: clampUnit(raw.normalMapping ?? base.normalMapping),
    roughnessMap: clampUnit(raw.roughnessMap ?? base.roughnessMap),
    ambientOcclusion: clampUnit(raw.ambientOcclusion ?? base.ambientOcclusion),
    softShadow: clampUnit(raw.softShadow ?? base.softShadow),
    planarReflection: clampUnit(raw.planarReflection ?? base.planarReflection),
    fresnelRim: clampUnit(raw.fresnelRim ?? base.fresnelRim),
    volumetricFog: clampUnit(raw.volumetricFog ?? base.volumetricFog),
    acesToneMapping:
      typeof raw.acesToneMapping === 'boolean' ? raw.acesToneMapping : base.acesToneMapping,
  };
}

export function hasAnyActiveShader(settings: ShaderSettings): boolean {
  return (
    settings.acesToneMapping ||
    settings.proceduralNoise > 0.001 ||
    settings.normalMapping > 0.001 ||
    settings.roughnessMap > 0.001 ||
    settings.ambientOcclusion > 0.001 ||
    settings.softShadow > 0.001 ||
    settings.planarReflection > 0.001 ||
    settings.fresnelRim > 0.001 ||
    settings.volumetricFog > 0.001
  );
}

export function loadShaderSettings(): ShaderSettings {
  if (typeof window === 'undefined') return SHADER_PRESETS.balanced;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return normalizeShaderSettings(JSON.parse(raw) as Partial<ShaderSettings>);
    }
  } catch {
    // Fall through to device-appropriate default
  }
  // Keep phones super fast & battery-friendly on first load; users can still enable WebGL via FX!
  const isMobileTouch =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(max-width: 767px), (pointer: coarse)').matches;
  return isMobileTouch ? SHADER_PRESETS.raw : SHADER_PRESETS.balanced;
}

export function saveShaderSettings(settings: ShaderSettings): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota / privacy errors
  }
}
