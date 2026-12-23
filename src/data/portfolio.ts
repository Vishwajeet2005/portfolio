import echoesMockupUrl from '../assets/projects/echoes-mockup.webp';
import dermaiLandingUrl from '../assets/projects/dermai-landing.webp';
import dermaiResultUrl from '../assets/projects/dermai-result.webp';
import dermaiTrackingUrl from '../assets/projects/dermai-tracking.webp';
import dermaiHistoryUrl from '../assets/projects/dermai-history.webp';
import dermaiLibraryUrl from '../assets/projects/dermai-library.webp';
import dermaiDoctorsUrl from '../assets/projects/dermai-doctors.webp';
import type {
  CertificationItem,
  ContributionItem,
  ExperienceItem,
  FreelanceOffering,
  ProjectItem,
  RoomMeta,
  SkillGroup,
} from '../types';

export const PROFILE = {
  name: 'Vishwajeet Vikram Borade',
  shortName: 'Vishwajeet',
  initials: 'VB',
  role: 'Backend & AI Engineer',
  headlineTagline:
    'Backend & AI Engineer · Flow Research Fellow · Open to internships & freelance sprints',
  subtitle: 'Python, FastAPI, PyTorch, LLM systems & full-stack builds',
  location: 'Chhatrapati Sambhajinagar, India',
  email: 'vishwajeetborade@gmail.com',
  githubUsername: 'Vishwajeet2005',
  githubUrl: 'https://github.com/Vishwajeet2005',
  twitterHandle: '@25_Lucifer9',
  twitterUrl: 'https://x.com/25_Lucifer9',
  siteUrl: 'https://runson.dev',
  resumePdfUrl: '/Vishwajeet_Borade_Resume.pdf',
  availability: 'Open to internships & select freelance projects',
  bio: [
    'Final-year Computer Science student specializing in AI/ML who builds reliable backends, agentic LLM systems, and production ML pipelines.',
    'Currently a Flow Research Fellow working on applied AI systems and quantitative ML (fxbot), while maintaining Nexus (my flagship solo-built AI game backend) and building Echoes of Truth.',
  ],
  education: {
    institution: 'Maharashtra Institute of Technology, Chhatrapati Sambhajinagar',
    degree: 'B.Tech in Computer Science and Engineering (AI/ML)',
    period: 'Expected May 2027',
    cgpa: '8.95 / 10',
  },
  quickStats: [
    { label: 'CGPA', value: '8.95' },
    { label: 'Nexus Tests', value: '191' },
    { label: 'Nexus Commits', value: '174' },
    { label: 'Hackathon Finish', value: '3rd' },
  ],
};

export const ROOMS: RoomMeta[] = [
  {
    id: 'about',
    shortLabel: 'About',
    roomName: 'Living Room',
    tagline: 'Intro, education, and the living-room cat.',
    floor: 0,
  },
  {
    id: 'projects',
    shortLabel: 'Projects',
    roomName: 'Dev Studio',
    tagline: 'Flagship builds, freelance work, hackathons, and active projects.',
    floor: 0,
  },
  {
    id: 'opensource',
    shortLabel: 'Open Source',
    roomName: 'Workshop',
    tagline: 'Applied AI contributions and live GitHub telemetry.',
    floor: 1,
  },
  {
    id: 'skills',
    shortLabel: 'Skills',
    roomName: 'Library',
    tagline: 'Tech stack, tools, and certifications.',
    floor: 1,
  },
  {
    id: 'experience',
    shortLabel: 'Timeline',
    roomName: 'Gallery',
    tagline: 'Fellowships, shipped systems, and milestones.',
    floor: 1,
  },
  {
    id: 'contact',
    shortLabel: 'Contact',
    roomName: 'Front Porch',
    tagline: 'Freelance inquiries, email, and GitHub.',
    floor: 0,
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'nexus',
    title: 'Nexus',
    subtitle: 'AI Game Backend & Multiplayer Platform',
    categories: ['featured'],
    period: 'Dec 2025 - Present',
    badge: 'Flagship',
    summary:
      'Flagship solo-built backend platform that gives game developers drop-in multiplayer session rooms and persistent AI-NPCs without wiring LLM infrastructure from scratch.',
    challenge:
      'Keeping NPC replies responsive when upstream LLM providers stall: built a provider-agnostic adapter (Groq, OpenAI, Anthropic) with a tested 10s timeout fallback so game sessions never hang.',
    highlights: [
      'Architected a FastAPI backend with WebSocket session rooms, PostgreSQL (Alembic migrations), Redis, and JWT auth.',
      'Implemented persistent NPC memory and emotional state across 3 LLM providers with automated fallback tests.',
      'Shipped Python and JavaScript SDKs alongside a 5-page React dashboard; used by 3 game-design peers.',
    ],
    metrics: [
      { label: 'Commits', value: '174' },
      { label: 'Automated Tests', value: '191' },
      { label: 'SDKs Shipped', value: '2' },
    ],
    stack: ['Python', 'FastAPI', 'WebSockets', 'PostgreSQL', 'Redis', 'React', 'TypeScript'],
    links: [
      {
        label: 'Source Repo',
        url: 'https://github.com/Vishwajeet2005/Nexus-AI-NPC-backend',
      },
    ],
  },
  {
    id: 'dtcm',
    title: 'DTCM',
    subtitle: 'Digital Twin CO₂ Monitoring & Prediction Platform',
    categories: ['featured', 'freelance'],
    period: 'Freelance Project',
    badge: 'Freelance',
    summary:
      'An enterprise-grade Digital Twin CO₂ monitoring and prediction platform engineered for municipal administrators, environmental authorities (CPCB/SPCB), smart city engineers, and environmental scientists to monitor, forecast, and optimize Direct Air Capture (DAC) interventions across Indian metropolitan air sheds.',
    challenge:
      'Modeling urban CO₂ dynamics across diverse stakeholders (policy regulators, smart city operators, and climate scientists) so forecasts translate directly into actionable DAC placement and optimization decisions.',
    highlights: [
      'Built digital-twin monitoring and forecasting workflows tailored to Indian metropolitan air sheds.',
      'Designed around municipal, CPCB/SPCB, smart city engineering, and environmental science use cases.',
      'Supports evaluation and optimization of Direct Air Capture (DAC) interventions.',
    ],
    metrics: [
      { label: 'Type', value: 'Freelance' },
      { label: 'Domain', value: 'Climate AI' },
      { label: 'Focus', value: 'DAC Twin' },
    ],
    stack: ['Digital Twin', 'CO₂ Forecasting', 'DAC Optimization', 'Python'],
    links: [{ label: 'Source Repo', url: 'https://github.com/Vishwajeet2005/DTCM' }],
  },
  {
    id: 'fxbot',
    title: 'fxbot ML Layer',
    subtitle: 'Quantitative Multi-Instrument Trading Pipeline',
    categories: ['featured', 'freelance'],
    period: 'Mar 2026 - Present',
    badge: 'Research · Freelance',
    summary:
      'Automated XGBoost modeling and validation layer built as both a Flow Research project and a freelance engagement for MetaTrader 5 across eight instruments.',
    challenge:
      'Preventing look-ahead leakage on noisy five-minute intraday data: enforced a strict chronological 20% hold-out split instead of shuffled k-fold validation.',
    highlights: [
      'Engineered 18 market features across 8 instruments (30,000 to 50,000 five-minute bars each) with retraining every 4 hours.',
      'Evaluated honestly at ROC-AUC 0.54-0.57 on out-of-sample chronological hold-outs.',
    ],
    metrics: [
      { label: 'Instruments', value: '8' },
      { label: 'ROC-AUC', value: '0.54-0.57' },
      { label: 'Retrain Cadence', value: '4h' },
    ],
    stack: ['Python', 'XGBoost', 'MetaTrader 5', 'Time-Series ML'],
    links: [],
    confidentialNote: 'Private repository (confidentiality / Flow Research)',
  },
  {
    id: 'network-guard-ml',
    title: 'NetworkGuard ML',
    subtitle: 'Containerized Real-Time Intrusion Detection System',
    categories: ['freelance'],
    period: 'Freelance Project',
    badge: 'Freelance',
    summary:
      'A fully containerized, real-time Intrusion Detection System (IDS) powered by machine learning. It ingests simulated network traffic, evaluates 41 distinct packet features against trained anomaly detection models, and serves telemetry to a live Next.js observability dashboard.',
    challenge:
      'Scoring 41 packet features in real time with low latency while keeping model inference, ingestion, and live dashboard telemetry cleanly containerized and observable.',
    highlights: [
      'Ingests simulated network traffic and evaluates 41 distinct packet features per flow against trained anomaly detection models.',
      'Fully containerized end-to-end architecture for reproducible deployment.',
      'Streams live detection telemetry directly to a Next.js observability dashboard.',
    ],
    metrics: [
      { label: 'Packet Features', value: '41' },
      { label: 'Detection', value: 'Real-Time' },
      { label: 'Dashboard', value: 'Next.js' },
    ],
    stack: ['Python', 'Machine Learning', 'Docker', 'Next.js', 'IDS'],
    links: [
      { label: 'Source Repo', url: 'https://github.com/Vishwajeet2005/NetworkGuard-ML' },
    ],
  },
  {
    id: 'echoes-of-truth',
    title: 'Echoes of Truth',
    subtitle: 'Multiplayer AI Detective & Interrogation Game',
    categories: ['featured', 'in-progress'],
    period: 'In Progress',
    badge: 'Building',
    summary:
      'A multiplayer detective game where you and your friends interrogate an AI suspect. Instead of choosing from pre-written dialogue options, you type your own questions — the AI suspect analyzes your tone, responds in real time, gets angry and stressed if pushed harshly, or opens up if you build trust. Your goal is to crack the alibi and elicit a confession.',
    challenge:
      'Driving believable real-time anger, stress, and trust dynamics from open-ended player phrasing so interrogations feel reactive and fair rather than scripted menus.',
    highlights: [
      'Free-text player interrogation with live tone analysis instead of pre-written dialogue trees.',
      'Dynamic AI suspect emotional state: harsh pressure spikes anger & stress while empathy builds trust.',
      'Co-op multiplayer investigation built around evidence folders, alibi tracking, and confession win states.',
    ],
    metrics: [
      { label: 'Status', value: 'Active Build' },
      { label: 'Mode', value: 'Multiplayer' },
      { label: 'Dialogue', value: 'Free-Text AI' },
    ],
    stack: ['Python', 'LLM Systems', 'Real-Time State', 'Multiplayer'],
    links: [],
    images: [
      {
        src: echoesMockupUrl,
        caption: 'Echoes of Truth — Interrogation room UI mockup (stress bar, timer, evidence & suspect dialogue)',
      },
    ],
  },
  {
    id: 'dermai',
    title: 'DermAI',
    subtitle: 'Skin Condition Screening Platform',
    categories: ['featured'],
    period: '2025',
    badge: 'Deployed',
    summary:
      'End-to-end computer vision web app classifying 121 skin conditions from Fitzpatrick 17k and HAM10000 with ONNX Runtime inference and strict input gating.',
    challenge:
      'Preventing garbage predictions on non-skin uploads and preserving PyTorch accuracy after export: added a 5-stage validation + OOD cutoff and held ONNX accuracy within 0.2 points of PyTorch (81.4% vs 81.2%).',
    highlights: [
      'Trained an EfficientNet-B3 model in PyTorch and exported it to ONNX Runtime for lightweight serving.',
      'Achieved 91.2% melanoma recall (103 of 113 cases) on a held-out 10% test split.',
      'Deployed FastAPI + PostgreSQL backend on Render paired with a Vercel frontend.',
    ],
    metrics: [
      { label: 'Top-1 Accuracy', value: '81.2%' },
      { label: 'Melanoma Recall', value: '91.2%' },
      { label: 'Classes', value: '121' },
    ],
    stack: ['PyTorch', 'ONNX Runtime', 'FastAPI', 'PostgreSQL', 'Vercel', 'Render'],
    links: [{ label: 'Source Repo', url: 'https://github.com/Vishwajeet2005/Derm-AI' }],
    images: [
      { src: dermaiLandingUrl, caption: 'DermAI — Landing page' },
      { src: dermaiResultUrl, caption: 'Assessment result — Folliculitis (83% match) + audio summary' },
      { src: dermaiTrackingUrl, caption: 'Longitudinal skin progression tracking across 17 scans' },
      { src: dermaiHistoryUrl, caption: 'Chronological assessment history timeline' },
      { src: dermaiLibraryUrl, caption: 'Condition encyclopedia with ICD codes & symptoms' },
      { src: dermaiDoctorsUrl, caption: 'Dermatologists near you — live care map' },
    ],
  },
  {
    id: 'cybershield',
    title: 'CyberShield AI',
    subtitle: 'Critical Infrastructure Resilience Backend',
    categories: ['hackathon'],
    period: 'ET AI Hackathon 2026',
    badge: 'Hackathon',
    summary:
      'Backend prototype combining live CVE/KEV scoring, attack-path graph analysis, and RAG-based threat-actor attribution.',
    challenge:
      'Making security logs tamper-evident while keeping threat attribution grounded in real techniques: paired a SHA-256 hash-chained audit log with ChromaDB retrieval over 40 MITRE ATT&CK entries.',
    highlights: [
      'Scored live vulnerabilities from CISA KEV and NVD across a 30-node, 45-edge NetworkX attack-path graph.',
      'Implemented a SHA-256 hash-chained audit log for integrity checks.',
      'Built a retrieval pipeline over 40 MITRE ATT&CK techniques using ChromaDB and Llama 3.3 70B.',
    ],
    metrics: [
      { label: 'Graph Nodes', value: '30' },
      { label: 'ATT&CK Techs', value: '40' },
      { label: 'Audit Chain', value: 'SHA-256' },
    ],
    stack: ['Python', 'FastAPI', 'ChromaDB', 'NetworkX', 'Llama 3.3 70B', 'RAG'],
    links: [{ label: 'Source Repo', url: 'https://github.com/Vishwajeet2005/CyberShield-AI' }],
  },
  {
    id: 'stockflow',
    title: 'StockFlow',
    subtitle: 'Full-Stack Inventory & Order System',
    categories: ['hackathon'],
    period: 'Sunmount Solutions Hackathon',
    badge: '3rd Place',
    summary:
      'Award-winning inventory, sales, purchasing, and manufacturing management platform shipped by a team of three.',
    challenge:
      'Preventing stock drift across concurrent sales, purchasing, and manufacturing actions: wrapped every balance update in database transactions and added SHA-256 rotating refresh tokens + TOTP 2FA.',
    highlights: [
      'Built 46 REST endpoints and 13 pages with transactional stock updates across workflows.',
      'Secured with 15-minute JWT access tokens, rotating 7-day refresh tokens (SHA-256 hashed), TOTP 2FA, and RBAC.',
      'Added deletion audit logs, daily 08:00 low-stock email digests, and Docker deployment.',
    ],
    metrics: [
      { label: 'Award', value: '3rd' },
      { label: 'REST Endpoints', value: '46' },
      { label: 'Pages', value: '13' },
    ],
    stack: ['TypeScript', 'Node.js', 'REST API', 'JWT + TOTP', 'Docker'],
    links: [{ label: 'Source Repo', url: 'https://github.com/Vishwajeet2005/StockFlow' }],
  },
];

export const FREELANCE_OFFERINGS: FreelanceOffering[] = [
  {
    title: 'AI & LLM Backend Engineering',
    description:
      'Provider-agnostic LLM orchestration, RAG pipelines, agent tooling, timeout fallbacks, and evaluation harnesses.',
    typicalScope: 'APIs, agents, memory & observability',
  },
  {
    title: 'Full-Stack MVP Builds',
    description:
      'Production-ready web apps with FastAPI or Node.js backends, auth (JWT/2FA/RBAC), PostgreSQL, and clean React UIs.',
    typicalScope: '1 to 4 week sprints',
  },
  {
    title: 'ML Pipelines & Forecasting',
    description:
      'Training, chronological hold-out validation, ONNX optimization, digital-twin analytics, and containerized serving.',
    typicalScope: 'Vision, security, climate & quant ML',
  },
];

export const OPEN_SOURCE_CONTRIBUTIONS: ContributionItem[] = [
  {
    id: 'harnessy-allowlist',
    repo: 'Harnessy',
    org: 'Flow Research',
    type: 'Framework',
    title: 'Proposed availableModels allowlist adopted at 2 entry points',
    summary:
      'Identified that Harnessy accepted unsupported model IDs and failed late at the provider. Proposed the availableModels allowlist design in fellowship meetings; the founders implemented and adopted it at two entry points.',
    impact: 'Implemented by founders · adopted into Harnessy',
    status: 'Merged',
    url: 'https://github.com/Vishwajeet2005',
    linkLabel: 'Private Repo',
  },
  {
    id: 'harnessy-multimodel',
    repo: 'Harnessy',
    org: 'Flow Research',
    type: 'PR',
    title: 'Multi-model integration triage & design collaboration',
    summary:
      'Diagnosed multi-model compatibility issues and worked through solutions with the Flow Research founders during weekly fellowship meetings and issue discussions.',
    impact: 'Improved cross-provider reliability (private repo)',
    status: 'Active',
    url: 'https://github.com/Vishwajeet2005',
    linkLabel: 'Private Repo',
  },
  {
    id: 'nexus-open-sdks',
    repo: 'Nexus-AI-NPC-backend',
    org: 'Vishwajeet2005',
    type: 'SDK',
    title: 'Open Python & JavaScript SDKs for AI-NPC game backends',
    summary:
      'Published developer-friendly SDKs with WebSocket rooms, persistent NPC memory, and multi-LLM timeout fallback covered by 49 SDK tests and 142 backend tests.',
    impact: '191 total automated tests · used by 3 game-design peers',
    status: 'Open Source',
    url: 'https://github.com/Vishwajeet2005/Nexus-AI-NPC-backend',
    linkLabel: 'View Repo',
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    id: 'flow-research',
    role: 'Flow Research Fellow (Harnessy, Applied AI)',
    org: 'Flow Research',
    period: 'Mar 2026 - Present',
    summary:
      'Research lab focused on applied AI and protocol design. Collaborating with founders on Harnessy and building quantitative ML systems.',
    bullets: [
      'Built the XGBoost ML layer of fxbot across 8 instruments (30k-50k 5-min bars each), retrained every 4 hours with chronological hold-out validation.',
      'Identified late provider failures on unsupported models in Harnessy; proposed an availableModels allowlist adopted and implemented by the founders at 2 entry points.',
      'Collaborated on multi-model integration issues through weekly fellowship meetings and design reviews.',
    ],
    tags: ['Applied AI', 'XGBoost', 'Research', 'Agents'],
  },
  {
    id: 'nexus-creator',
    role: 'Creator & Sole Developer',
    org: 'Nexus (AI Game Backend)',
    period: 'Dec 2025 - Present',
    summary:
      'Flagship end-to-end backend platform that adds multiplayer rooms and memory-backed AI-NPCs to indie games.',
    bullets: [
      'Authored 174 commits spanning FastAPI, WebSockets, PostgreSQL + Alembic, Redis, and JWT auth.',
      'Implemented persistent NPC memory and emotional state over Groq, OpenAI, and Anthropic with 10s timeout fallback.',
      'Shipped Python & JS SDKs plus a 5-page React dashboard backed by 191 automated tests (142 backend, 28 Python SDK, 21 JS SDK).',
    ],
    tags: ['FastAPI', 'WebSockets', 'SDKs', 'PostgreSQL'],
    url: 'https://github.com/Vishwajeet2005/Nexus-AI-NPC-backend',
    linkLabel: 'Source Repo',
  },
  {
    id: 'mit-csn',
    role: 'B.Tech CSE (AI/ML Specialization)',
    org: 'Maharashtra Institute of Technology, Chhatrapati Sambhajinagar',
    period: 'Expected May 2027',
    summary: 'CGPA: 8.95 / 10. Focus on machine learning, backend engineering, and systems design.',
    bullets: [
      '3rd Place at Sunmount Solutions Hackathon (StockFlow, team of 3).',
      'Built CyberShield AI prototype for ET AI Hackathon 2026.',
      'Completed IBM AI Developer (2025) and NVIDIA AI Infrastructure (2025) certifications.',
    ],
    tags: ['AI/ML', 'Hackathons', 'Systems'],
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    category: 'Languages',
    items: ['Python', 'TypeScript', 'JavaScript', 'C++', 'SQL'],
  },
  {
    category: 'Backend',
    items: ['FastAPI', 'Node.js', 'REST APIs', 'WebSockets', 'JWT Auth', 'Alembic'],
  },
  {
    category: 'AI / ML',
    items: [
      'PyTorch',
      'ONNX Runtime',
      'XGBoost',
      'RAG',
      'Neural Networks',
      'Deep Learning',
      'ChromaDB',
      'NetworkX',
    ],
  },
  {
    category: 'Frontend',
    items: ['React', 'Tailwind CSS', 'HTML5 Canvas'],
  },
  {
    category: 'Data & Infra',
    items: ['PostgreSQL', 'Redis', 'Docker', 'Vercel', 'Render'],
  },
  {
    category: 'Tools',
    items: ['Git', 'GitHub', 'Automated Testing'],
  },
];

export const CERTIFICATIONS: CertificationItem[] = [
  {
    title: 'IBM AI Developer',
    issuer: 'IBM',
    year: '2025',
  },
  {
    title: 'NVIDIA AI Infrastructure',
    issuer: 'NVIDIA',
    year: '2025',
  },
];
