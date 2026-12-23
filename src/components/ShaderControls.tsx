import { useEffect, useRef } from 'react';
import { ArrowCounterClockwise, SlidersHorizontal, Sparkle, X } from '@phosphor-icons/react';
import {
  SHADER_EFFECT_META,
  SHADER_PRESETS,
  type ShaderPreset,
  type ShaderSettings,
} from '../game/art/shaderSettings';

interface ShaderControlsProps {
  settings: ShaderSettings;
  webglActive: boolean;
  onChange: (next: ShaderSettings) => void;
  onClose: () => void;
}

const PRESETS: { id: ShaderPreset; label: string }[] = [
  { id: 'raw', label: 'Raw' },
  { id: 'balanced', label: 'Balanced' },
  { id: 'cinematic', label: 'Cinematic' },
];

export function ShaderControls({
  settings,
  webglActive,
  onChange,
  onClose,
}: ShaderControlsProps) {
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const applyPreset = (id: ShaderPreset) => {
    onChange({ ...SHADER_PRESETS[id] });
  };

  return (
    <div
      role="dialog"
      aria-label="Rendering and Shader FX controls"
      className="no-print fixed bottom-12 right-4 sm:right-6 z-40 w-[min(320px,calc(100vw-2rem))] pixel-panel overflow-hidden animate-fade-in"
    >
      <div className="px-3.5 py-2.5 bg-[#232033] border-b-2 border-[#453f5e] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <SlidersHorizontal size={14} weight="duotone" className="text-[#e8944f] shrink-0" />
          <span className="font-pixel text-[10px] text-[#f5f0e7] truncate">
            Shader Pipeline
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <span
            className={`px-1.5 py-0.5 text-[9px] font-mono-code rounded-[2px] border ${
              webglActive
                ? 'bg-[#1c2e24] border-[#4f8564] text-[#91d9a1]'
                : 'bg-[#2c221d] border-[#8c5a38] text-[#f2b05e]'
            }`}
          >
            {webglActive ? 'WebGL' : '2D Fallback'}
          </span>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close shader controls"
            className="pixel-btn h-7 w-7 bg-[#2d2940] text-[#f5f0e7] flex items-center justify-center cursor-pointer"
          >
            <X size={13} weight="bold" />
          </button>
        </div>
      </div>

      <div className="p-3.5 space-y-3 max-h-[68dvh] overflow-y-auto drawer-scroll">
        {/* Preset Selector */}
        <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Shader presets">
          {PRESETS.map((p) => {
            const active = settings.preset === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p.id)}
                className={`pixel-btn py-1.5 text-[11px] font-semibold cursor-pointer ${
                  active
                    ? 'pixel-btn-accent'
                    : 'bg-[#252236] text-[#d6cfe0] hover:bg-[#302c45]'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        {/* 8 Continuous Shader Sliders */}
        <div className="space-y-2.5 pt-1">
          {SHADER_EFFECT_META.map((meta) => {
            const val = settings[meta.key];
            const pct = Math.round(val * 100);
            return (
              <label key={meta.key} className="block space-y-1">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-medium text-[#f5f0e7]">{meta.label}</span>
                  <span className="font-mono-code text-[10px] text-[#e8944f] tabular-nums">
                    {pct}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={val}
                  onChange={(e) =>
                    onChange({
                      ...settings,
                      preset: 'custom',
                      [meta.key]: Number(e.target.value),
                    })
                  }
                  className="w-full h-1.5 accent-[#e8944f] cursor-pointer"
                />
                <span className="block text-[10px] text-[#938aa6] leading-tight">
                  {meta.hint}
                </span>
              </label>
            );
          })}
        </div>

        {/* ACES Filmic Tone Mapping Toggle */}
        <div className="pt-2 border-t border-[#36314c] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[11px] font-medium text-[#f5f0e7] flex items-center gap-1.5">
              <Sparkle size={12} weight="duotone" className="text-[#e8944f]" />
              <span>ACES Filmic Tone Mapping</span>
            </div>
            <div className="text-[10px] text-[#938aa6]">
              Narkowicz curve + linear sRGB gamma
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.acesToneMapping}
            onClick={() =>
              onChange({
                ...settings,
                preset: 'custom',
                acesToneMapping: !settings.acesToneMapping,
              })
            }
            className={`pixel-btn px-2.5 py-1 text-[10px] font-mono-code font-bold cursor-pointer shrink-0 ${
              settings.acesToneMapping
                ? 'pixel-btn-accent'
                : 'bg-[#252236] text-[#bbb3c9]'
            }`}
          >
            {settings.acesToneMapping ? 'ON' : 'OFF'}
          </button>
        </div>

        <button
          type="button"
          onClick={() => applyPreset('balanced')}
          className="w-full pixel-btn py-1.5 bg-[#242134] hover:bg-[#2f2b42] text-[11px] text-[#d6cfe0] flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <ArrowCounterClockwise size={12} />
          <span>Reset to Balanced</span>
        </button>
      </div>
    </div>
  );
}
