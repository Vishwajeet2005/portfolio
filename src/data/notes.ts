export type NoteCategory =
  | 'AI Systems'
  | 'Engineering'
  | 'Research'
  | 'Building'
  | 'Lessons';

export interface BoardNote {
  id: string;
  title: string;
  category: NoteCategory;
  date: string;
  /** Pastel sticky-note paper hex (high-contrast dark ink on top). */
  paperColor: string;
  paperEdge: string;
  pinColor: string;
  tiltDeg: number;
  excerpt: string;
  body: string[];
  relatedLabel?: string;
  relatedUrl?: string;
}

/**
 * Curated thoughts & engineering notes pinned on the Dev Studio corkboard.
 * Grounded in real projects & lessons — edit/append freely as new thoughts ship.
 */
export const BOARD_NOTES: BoardNote[] = [
  {
    id: 'llm-timeouts',
    title: 'Design for the LLM hanging, not just replying',
    category: 'AI Systems',
    date: 'Nexus Note',
    paperColor: '#cfe2e8',
    paperEdge: '#9cb8c2',
    pinColor: '#c94c4c',
    tiltDeg: -1.8,
    excerpt: 'Why a tested 10s fallback matters more in a live game room than clever prompts.',
    body: [
      'When building Nexus, the fastest way to break a multiplayer session wasn’t a bad NPC reply — it was an upstream LLM provider stalling forever while players waited.',
      'Wrapping Groq, OpenAI, and Anthropic behind one provider-agnostic adapter with a strict, tested 10-second timeout fallback changed how reliable the backend felt immediately.',
      'My default rule for AI features now: write the fallback path and failure test before tuning the prompt.',
    ],
    relatedLabel: 'Nexus Repo',
    relatedUrl: 'https://github.com/Vishwajeet2005/Nexus-AI-NPC-backend',
  },
  {
    id: 'honest-splits',
    title: 'Shuffled k-fold lies on time-series data',
    category: 'Research',
    date: 'fxbot Note',
    paperColor: '#f5e6a3',
    paperEdge: '#d4be68',
    pinColor: '#3a75a8',
    tiltDeg: 1.4,
    excerpt: 'Chronological hold-outs hurt ego first and save you from fake metrics later.',
    body: [
      'On five-minute intraday bars in fxbot, random shuffling leaks tomorrow’s volatility straight into today’s training fold and makes weak signals look heroic.',
      'Switching to a strict chronological 20% hold-out split across 8 instruments dropped the headline score to an honest ROC-AUC of 0.54–0.57 — numbers you can actually trust.',
      'A modest real result beats an inflated leakage metric every single time.',
    ],
    relatedLabel: 'GitHub Profile',
    relatedUrl: 'https://github.com/Vishwajeet2005',
  },
  {
    id: 'input-gating',
    title: 'Reject bad inputs before calling your model',
    category: 'AI Systems',
    date: 'DermAI Note',
    paperColor: '#f5cbd6',
    paperEdge: '#d49aa8',
    pinColor: '#4c8f62',
    tiltDeg: 2.0,
    excerpt: 'A classifier happily labels a coffee mug if you never build an OOD gate.',
    body: [
      'While shipping DermAI across 121 skin condition classes, one real UX trap stood out: users can upload anything, and a raw softmax layer will confidently pick a medical label for a blank wall.',
      'Adding a 5-stage validation and out-of-distribution cutoff before ONNX Runtime inference prevented junk predictions — while holding export accuracy within 0.2 points of PyTorch (81.4% vs 81.2%).',
      'Model quality only starts at the weights; real trustworthiness lives in the guardrails around inference.',
    ],
    relatedLabel: 'DermAI Repo',
    relatedUrl: 'https://github.com/Vishwajeet2005/Derm-AI',
  },
  {
    id: 'fail-loudly',
    title: 'Fail early at the boundary, not late upstream',
    category: 'Engineering',
    date: 'Harnessy Note',
    paperColor: '#f2c8a8',
    paperEdge: '#cc9b78',
    pinColor: '#8c53a8',
    tiltDeg: -1.3,
    excerpt: 'Proposing an availableModels allowlist during Flow Research fellowship reviews.',
    body: [
      'During weekly Flow Research fellowship meetings on Harnessy, unsupported model IDs were slipping past entry points and failing deep at the provider call.',
      'Proposing an explicit availableModels allowlist made bad configurations fail immediately with clear errors instead of wasting latency and debugging time downstream.',
      'Seeing the founders adopt and implement it at two entry points taught me how valuable crisp interface reviews are — even before writing a PR yourself.',
    ],
    relatedLabel: 'GitHub Profile',
    relatedUrl: 'https://github.com/Vishwajeet2005',
  },
  {
    id: 'domain-first',
    title: 'Stakeholders shape architecture more than stacks',
    category: 'Lessons',
    date: 'DTCM Note',
    paperColor: '#cde8d5',
    paperEdge: '#95bfa1',
    pinColor: '#d97a38',
    tiltDeg: -1.1,
    excerpt: 'Municipal regulators, CPCB/SPCB teams, and scientists read the same CO₂ data differently.',
    body: [
      'Working on DTCM (Digital Twin CO₂ Monitoring & Prediction) forced a mindset shift away from purely model-centric thinking.',
      'A municipal administrator wants clear intervention trade-offs for Direct Air Capture (DAC); an environmental scientist wants air-shed forecast behavior they can inspect and question.',
      'Good freelance and applied engineering starts by modeling the decision the user needs to make, then picking the simplest stack that supports it.',
    ],
    relatedLabel: 'DTCM Repo',
    relatedUrl: 'https://github.com/Vishwajeet2005/DTCM',
  },
  {
    id: 'echoes-wip',
    title: 'Building in public: Echoes of Truth',
    category: 'Building',
    date: 'Active Draft',
    paperColor: '#f2dc9b',
    paperEdge: '#ccb063',
    pinColor: '#c94c4c',
    tiltDeg: 1.7,
    excerpt: 'What’s pinned on the desk right now while iterating on core architecture.',
    body: [
      'Echoes of Truth is my current active build alongside fellowship and freelance work.',
      'Right now I’m keeping the scope tight and iterating on the core experience before posting screenshots, metrics, or a public case study here.',
      'This board is where I’ll keep dropping raw build notes, design trade-offs, and lessons learned as milestones ship.',
    ],
    relatedLabel: 'GitHub Profile',
    relatedUrl: 'https://github.com/Vishwajeet2005',
  },
];
