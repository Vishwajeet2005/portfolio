import { useEffect, useRef, useState } from 'react';
import {
  ArrowSquareOut,
  Check,
  Coffee,
  Copy,
  EnvelopeSimple,
  Heart,
  Star,
  X,
} from '@phosphor-icons/react';
import { PROFILE } from '../data/portfolio';
import { sound } from '../lib/sound';

interface CoffeeModalProps {
  onClose: () => void;
  onToast: (message: string) => void;
}

const TIERS = [
  { id: 'espresso', cups: 1, label: '1 Espresso', vibe: 'Keeps a FastAPI endpoint snappy' },
  { id: 'matcha', cups: 3, label: '3 Coffees', vibe: 'Fuels a late-night PyTorch eval run' },
  { id: 'sprint', cups: 5, label: 'Debug Fuel', vibe: 'Powers an entire Echoes of Truth build' },
];

export function CoffeeModal({ onClose, onToast }: CoffeeModalProps) {
  const [selected, setSelected] = useState(TIERS[0].id);
  const [copied, setCopied] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const tier = TIERS.find((t) => t.id === selected) ?? TIERS[0];
  const sponsorUrl = 'coffeeUrl' in PROFILE ? String((PROFILE as { coffeeUrl?: string }).coffeeUrl ?? '') : '';

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      sound.playSip();
      onToast('Email copied — thank you for the support!');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      onToast(`Email: ${PROFILE.email}`);
    }
  };

  const mailHref = `mailto:${PROFILE.email}?subject=${encodeURIComponent(
    `Sponsor a coffee (${tier.label})`,
  )}&body=${encodeURIComponent(
    `Hi Vishwajeet,\n\nI loved exploring your pixel house and would love to sponsor ${tier.label}! Share your UPI / Buy Me a Coffee link when you're free.\n`,
  )}`;

  return (
    <div
      className="no-print fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#0b0a12]/70 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Sponsor my coffee"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="pixel-panel w-full max-w-md overflow-hidden">
        <div className="px-5 py-4 bg-[#232033] border-b-2 border-[#453f5e] flex items-start justify-between gap-3">
          <div>
            <div className="font-pixel text-[10px] text-[#e8944f] flex items-center gap-1.5">
              <Coffee size={14} weight="duotone" />
              <span>Dev Studio Fuel</span>
            </div>
            <h2 className="mt-1 text-lg font-bold text-[#f5f0e7]">Sponsor My Coffee</h2>
            <p className="text-xs text-[#bbb3c9] mt-0.5">
              Enjoyed Nexus, DermAI, or exploring this house? Fuel the next build.
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close sponsor modal"
            className="pixel-btn h-8 w-8 bg-[#2d2940] text-[#f5f0e7] flex items-center justify-center cursor-pointer"
          >
            <X size={16} weight="bold" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="grid grid-cols-3 gap-2">
            {TIERS.map((item) => {
              const active = item.id === selected;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    sound.playSip();
                    setSelected(item.id);
                  }}
                  className={`p-3 rounded-[2px] border text-center space-y-1 cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#33272b] border-[#e8944f] text-[#f5f0e7]'
                      : 'bg-[#191724] border-[#3a3452] text-[#d6cfe0] hover:border-[#605882]'
                  }`}
                >
                  <div className="flex justify-center text-[#e8944f]">
                    <Coffee size={18} weight={active ? 'fill' : 'duotone'} />
                  </div>
                  <div className="text-xs font-bold">{item.label}</div>
                </button>
              );
            })}
          </div>

          <p className="text-xs text-[#d6cfe0] bg-[#191724] border border-[#3a3452] rounded-[2px] px-3 py-2">
            {tier.vibe}
          </p>

          <div className="flex flex-wrap gap-2">
            {sponsorUrl ? (
              <a
                href={sponsorUrl}
                target="_blank"
                rel="noreferrer"
                className="pixel-btn pixel-btn-accent flex-1 py-2.5 px-4 text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <Heart size={14} weight="fill" />
                <span>Sponsor {tier.label}</span>
                <ArrowSquareOut size={12} />
              </a>
            ) : (
              <a
                href={mailHref}
                className="pixel-btn pixel-btn-accent flex-1 py-2.5 px-4 text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <EnvelopeSimple size={14} weight="bold" />
                <span>Ask for Sponsor Link</span>
              </a>
            )}
            <button
              type="button"
              onClick={handleCopyEmail}
              className="pixel-btn py-2.5 px-3 bg-[#1e1b2c] text-[#f5f0e7] hover:text-[#e8944f] text-xs flex items-center gap-1.5 cursor-pointer"
            >
              {copied ? <Check size={14} className="text-[#91d9a1]" /> : <Copy size={14} />}
              <span>{copied ? 'Copied' : 'Email'}</span>
            </button>
          </div>

          <div className="pt-2 border-t border-[#35304a] flex items-center justify-between gap-2 text-[11px] text-[#bbb3c9]">
            <span>Prefer free support?</span>
            <a
              href="https://github.com/Vishwajeet2005/Nexus-AI-NPC-backend"
              target="_blank"
              rel="noreferrer"
              className="font-mono-code text-[#e8944f] hover:underline inline-flex items-center gap-1"
            >
              <Star size={12} weight="fill" />
              <span>Star Nexus on GitHub</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
