interface ProjectAppIconProps {
  id: string;
  size?: number;
  className?: string;
}

/**
 * 8 bespoke layered SVG squircle app icons for StudioOS — each with rich gradients,
 * subtle top glass sheen, crisp inner depth, and a unique visual identity.
 */
export function ProjectAppIcon({ id, size = 56, className = '' }: ProjectAppIconProps) {
  const s = `drop-shadow-[0_6px_12px_rgba(0,0,0,0.65)] ${className}`;

  if (id === 'nexus') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" className={s} aria-hidden="true">
        <defs>
          <linearGradient id="ic-nx-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2f1c14" />
            <stop offset="55%" stopColor="#1b141a" />
            <stop offset="100%" stopColor="#110e15" />
          </linearGradient>
          <linearGradient id="ic-nx-core" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffd07b" />
            <stop offset="100%" stopColor="#e87a2e" />
          </linearGradient>
          <radialGradient id="ic-nx-glow" cx="50%" cy="50%" r="45%">
            <stop offset="0%" stopColor="#ffae4a" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#ffae4a" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect x="2" y="2" width="60" height="60" rx="14" fill="url(#ic-nx-bg)" stroke="#69422b" strokeWidth="1.5" />
        <rect x="3.5" y="3.5" width="57" height="24" rx="12" fill="white" fillOpacity="0.06" />
        <circle cx="32" cy="32" r="24" fill="url(#ic-nx-glow)" />
        {/* Circuit traces */}
        <g stroke="#e8944f" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.9">
          <path d="M22 14V21M32 11V20M42 14V21" />
          <path d="M22 43V50M32 44V53M42 43V50" />
          <path d="M14 22H21M11 32H20M14 42H21" />
          <path d="M43 22H50M44 32H53M43 42H50" />
        </g>
        {/* Outer neural chip */}
        <rect x="20" y="20" width="24" height="24" rx="6" fill="#23191d" stroke="url(#ic-nx-core)" strokeWidth="2.5" />
        <rect x="25.5" y="25.5" width="13" height="13" rx="3" fill="url(#ic-nx-core)" />
        <circle cx="32" cy="32" r="3" fill="#24150e" />
        {/* Synaptic sparks */}
        <circle cx="14" cy="22" r="2.2" fill="#7fe3ff" />
        <circle cx="50" cy="42" r="2.2" fill="#7fe3ff" />
        <circle cx="42" cy="14" r="2" fill="#ffd98a" />
        <circle cx="22" cy="50" r="2" fill="#ffd98a" />
      </svg>
    );
  }

  if (id === 'dtcm') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" className={s} aria-hidden="true">
        <defs>
          <linearGradient id="ic-dt-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#143d32" />
            <stop offset="100%" stopColor="#0b1f1c" />
          </linearGradient>
          <radialGradient id="ic-dt-globe" cx="38%" cy="32%" r="65%">
            <stop offset="0%" stopColor="#89f0b8" />
            <stop offset="52%" stopColor="#2ca677" />
            <stop offset="100%" stopColor="#114d3d" />
          </radialGradient>
        </defs>
        <rect x="2" y="2" width="60" height="60" rx="14" fill="url(#ic-dt-bg)" stroke="#3d8c6e" strokeWidth="1.5" />
        <rect x="3.5" y="3.5" width="57" height="24" rx="12" fill="white" fillOpacity="0.08" />
        {/* Digital twin globe */}
        <circle cx="32" cy="33" r="15.5" fill="url(#ic-dt-globe)" stroke="#b3ffd6" strokeWidth="1.2" strokeOpacity="0.55" />
        {/* Latitude / longitude arcs */}
        <ellipse cx="32" cy="33" rx="7.5" ry="15.5" fill="none" stroke="#e4fff0" strokeOpacity="0.38" strokeWidth="1.2" />
        <line x1="16.5" y1="33" x2="47.5" y2="33" stroke="#e4fff0" strokeOpacity="0.35" strokeWidth="1.2" />
        <path d="M19.5 25.5 Q32 29 44.5 25.5" fill="none" stroke="#e4fff0" strokeOpacity="0.3" strokeWidth="1.1" />
        {/* Atmospheric CO2 orbital ring */}
        <ellipse
          cx="32"
          cy="33"
          rx="23"
          ry="8.5"
          transform="rotate(-24 32 33)"
          fill="none"
          stroke="#ffd478"
          strokeWidth="2.1"
          strokeDasharray="6 3"
        />
        <circle cx="51.5" cy="24.5" r="3" fill="#ffe08a" stroke="#182a23" strokeWidth="1.3" />
        <circle cx="15" cy="40" r="2.2" fill="#88ffd1" />
      </svg>
    );
  }

  if (id === 'fxbot') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" className={s} aria-hidden="true">
        <defs>
          <linearGradient id="ic-fx-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2c2414" />
            <stop offset="100%" stopColor="#12100d" />
          </linearGradient>
          <linearGradient id="ic-fx-line" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#f2b84b" />
            <stop offset="100%" stopColor="#7ef0a6" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="60" height="60" rx="14" fill="url(#ic-fx-bg)" stroke="#8c6d32" strokeWidth="1.5" />
        <rect x="3.5" y="3.5" width="57" height="24" rx="12" fill="white" fillOpacity="0.06" />
        {/* Subtle horizontal chart grid */}
        <g stroke="#ffffff" strokeOpacity="0.09" strokeWidth="1">
          <line x1="12" y1="22" x2="52" y2="22" />
          <line x1="12" y1="33" x2="52" y2="33" />
          <line x1="12" y1="44" x2="52" y2="44" />
        </g>
        {/* Candlesticks */}
        <g strokeLinecap="round">
          <line x1="18" y1="27" x2="18" y2="48" stroke="#f07e7e" strokeWidth="1.8" />
          <rect x="14.5" y="31" width="7" height="12" rx="1.5" fill="#e56969" />
          <line x1="30" y1="22" x2="30" y2="44" stroke="#f5cb6c" strokeWidth="1.8" />
          <rect x="26.5" y="26" width="7" height="13" rx="1.5" fill="#e5b84b" />
          <line x1="42" y1="15" x2="42" y2="38" stroke="#7ef0a6" strokeWidth="1.8" />
          <rect x="38.5" y="19" width="7" height="14" rx="1.5" fill="#4ecf82" />
        </g>
        {/* Trend arrow */}
        <path d="M13 46 L27 36 L35 39 L49 18" fill="none" stroke="url(#ic-fx-line)" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M43 18 H49.5 V24.5" fill="none" stroke="#9bf7bc" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (id === 'network-guard-ml') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" className={s} aria-hidden="true">
        <defs>
          <linearGradient id="ic-ng-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0f2c42" />
            <stop offset="100%" stopColor="#091522" />
          </linearGradient>
          <radialGradient id="ic-ng-rad" cx="50%" cy="50%" r="45%">
            <stop offset="0%" stopColor="#4fd9ff" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#4fd9ff" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect x="2" y="2" width="60" height="60" rx="14" fill="url(#ic-ng-bg)" stroke="#388bb3" strokeWidth="1.5" />
        <rect x="3.5" y="3.5" width="57" height="24" rx="12" fill="white" fillOpacity="0.07" />
        <circle cx="32" cy="32" r="22" fill="url(#ic-ng-rad)" />
        {/* Radar concentric rings */}
        <circle cx="32" cy="32" r="18" fill="none" stroke="#5bd4ff" strokeOpacity="0.32" strokeWidth="1.3" />
        <circle cx="32" cy="32" r="11" fill="none" stroke="#5bd4ff" strokeOpacity="0.45" strokeWidth="1.3" />
        {/* Network packet links */}
        <g stroke="#80e3ff" strokeWidth="1.6" opacity="0.78">
          <line x1="18" y1="19" x2="32" y2="32" />
          <line x1="46" y1="18" x2="32" y2="32" />
          <line x1="48" y1="44" x2="32" y2="32" />
          <line x1="16" y1="45" x2="32" y2="32" />
        </g>
        {/* Live IDS packet waveform */}
        <path
          d="M11 33 H22 L25.5 23 L30.5 41 L35 26 L38.5 35 L42 33 H53"
          fill="none"
          stroke="#9ef0ff"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="18" cy="19" r="3" fill="#5bd4ff" />
        <circle cx="46" cy="18" r="2.8" fill="#ffb86b" />
        <circle cx="48" cy="44" r="3" fill="#5bd4ff" />
        <circle cx="16" cy="45" r="2.6" fill="#79f0b0" />
      </svg>
    );
  }

  if (id === 'echoes-of-truth') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" className={s} aria-hidden="true">
        <defs>
          <linearGradient id="ic-eo-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2c1d45" />
            <stop offset="100%" stopColor="#120c1c" />
          </linearGradient>
          <linearGradient id="ic-eo-beam" x1="0.5" y1="0" x2="0.5" y2="1">
            <stop offset="0%" stopColor="#ffd885" stopOpacity="0.62" />
            <stop offset="100%" stopColor="#ffd885" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="60" height="60" rx="14" fill="url(#ic-eo-bg)" stroke="#7b58a8" strokeWidth="1.5" />
        <rect x="3.5" y="3.5" width="57" height="24" rx="12" fill="white" fillOpacity="0.06" />
        {/* Interrogation room lamp cone */}
        <path d="M26 14 H38 L52 54 H12 Z" fill="url(#ic-eo-beam)" />
        <path d="M22 14 Q32 8 42 14 Z" fill="#e5d5ff" />
        <circle cx="32" cy="14" r="2.5" fill="#ffe299" />
        {/* Magnifying glass & tone waveform */}
        <circle cx="29.5" cy="34.5" r="11" fill="#1e152e" fillOpacity="0.82" stroke="#d0b3ff" strokeWidth="3" />
        <line x1="37.8" y1="42.5" x2="46.5" y2="51" stroke="#ffd885" strokeWidth="4" strokeLinecap="round" />
        <path
          d="M22.5 34.5 H25 L27 29.5 L29.5 39.5 L32 31 L34 36.5 L36.5 34.5"
          fill="none"
          stroke="#ffd480"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (id === 'dermai') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" className={s} aria-hidden="true">
        <defs>
          <linearGradient id="ic-dm-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#4c1c31" />
            <stop offset="100%" stopColor="#1f0d18" />
          </linearGradient>
          <radialGradient id="ic-dm-lens" cx="42%" cy="38%" r="60%">
            <stop offset="0%" stopColor="#ffc8db" />
            <stop offset="55%" stopColor="#f0729e" />
            <stop offset="100%" stopColor="#85284c" />
          </radialGradient>
        </defs>
        <rect x="2" y="2" width="60" height="60" rx="14" fill="url(#ic-dm-bg)" stroke="#c25e84" strokeWidth="1.5" />
        <rect x="3.5" y="3.5" width="57" height="24" rx="12" fill="white" fillOpacity="0.08" />
        {/* Optical scan frame ticks */}
        <g stroke="#ffb3ce" strokeWidth="2.2" strokeLinecap="round" fill="none">
          <path d="M13 21 V15 H19" />
          <path d="M45 15 H51 V21" />
          <path d="M13 43 V49 H19" />
          <path d="M45 49 H51 V43" />
        </g>
        {/* Dermatoscopy lens */}
        <circle cx="32" cy="32" r="14.5" fill="url(#ic-dm-lens)" stroke="#ffe0ec" strokeWidth="1.6" />
        <circle cx="32" cy="32" r="10" fill="none" stroke="white" strokeOpacity="0.35" strokeWidth="1.1" strokeDasharray="3 3" />
        {/* Crisp medical cross emblem */}
        <rect x="29.3" y="24.5" width="5.4" height="15" rx="1.6" fill="#fff8fa" />
        <rect x="24.5" y="29.3" width="15" height="5.4" rx="1.6" fill="#fff8fa" />
      </svg>
    );
  }

  if (id === 'cybershield') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" className={s} aria-hidden="true">
        <defs>
          <linearGradient id="ic-cs-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3d171c" />
            <stop offset="100%" stopColor="#160c10" />
          </linearGradient>
          <linearGradient id="ic-cs-shield" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ff8875" />
            <stop offset="55%" stopColor="#d93f4c" />
            <stop offset="100%" stopColor="#7a1b2b" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="60" height="60" rx="14" fill="url(#ic-cs-bg)" stroke="#b34650" strokeWidth="1.5" />
        <rect x="3.5" y="3.5" width="57" height="24" rx="12" fill="white" fillOpacity="0.06" />
        {/* Layered hexagonal firewall crest */}
        <path
          d="M32 11 L49 18 V33 C49 43 41.5 50 32 54 C22.5 50 15 43 15 33 V18 Z"
          fill="url(#ic-cs-shield)"
          stroke="#ffc4b8"
          strokeWidth="1.6"
        />
        <path
          d="M32 17 L43 22 V32.5 C43 39.2 38 44 32 47 C26 44 21 39.2 21 32.5 V22 Z"
          fill="#261015"
          stroke="#ff9e8f"
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />
        {/* Glowing security keyhole/lock */}
        <path d="M27.5 31 V28 A4.5 4.5 0 0 1 36.5 28 V31" fill="none" stroke="#ffd480" strokeWidth="2.4" strokeLinecap="round" />
        <rect x="25.5" y="31" width="13" height="10" rx="2.5" fill="#ffd480" />
        <circle cx="32" cy="36" r="1.8" fill="#2b1216" />
        {/* Diagonal laser scan bar */}
        <line x1="12" y1="24" x2="52" y2="39" stroke="#ffe5e0" strokeOpacity="0.4" strokeWidth="1.4" />
      </svg>
    );
  }

  // stockflow
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={s} aria-hidden="true">
      <defs>
        <linearGradient id="ic-sf-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#163052" />
          <stop offset="100%" stopColor="#0c1729" />
        </linearGradient>
        <linearGradient id="ic-sf-top" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#9ed7ff" />
          <stop offset="100%" stopColor="#56a7e8" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="14" fill="url(#ic-sf-bg)" stroke="#4c8ac2" strokeWidth="1.5" />
      <rect x="3.5" y="3.5" width="57" height="24" rx="12" fill="white" fillOpacity="0.08" />
      {/* 3D Isometric Cube */}
      <polygon points="32,14 48,23 32,32 16,23" fill="url(#ic-sf-top)" stroke="#e6f5ff" strokeWidth="1" />
      <polygon points="16,23 32,32 32,50 16,41" fill="#2d6ea8" stroke="#9ed7ff" strokeWidth="0.8" />
      <polygon points="48,23 32,32 32,50 48,41" fill="#1e4b78" stroke="#85c4f5" strokeWidth="0.8" />
      {/* Flowing golden tape / supply ribbon */}
      <path d="M24 18.5 L40 27.5 V35.5" fill="none" stroke="#ffd478" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M11 45 Q32 56 52 40" fill="none" stroke="#7ef0ba" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M46.5 39 L52.5 39.5 L51 45.5" fill="none" stroke="#7ef0ba" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
