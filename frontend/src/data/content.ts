export type ArcadeGame = 'pong' | 'snake' | 'breakout' | 'dodge';
export const ARCADE_GAMES: readonly ArcadeGame[] = ['pong', 'snake', 'breakout', 'dodge'] as const;

export const GAME_MAX_SCORE: Record<ArcadeGame, number> = {
  pong: 11,
  snake: 500,
  breakout: 500,
  dodge: 5000,
};

export interface ArchitectureNode {
  id: string;
  label: string;
  sublabel: string;
  tone: 'paper' | 'red' | 'blue' | 'yellow' | 'ink';
}

export interface ArchitectureEdge {
  from: string;
  to: string;
  label?: string;
}

export interface Project {
  id: string;
  num: string;
  title: string;
  subtitle: string;
  kind: string;
  status: string;
  featured: boolean;
  desc: string;
  overview: string;
  problem: string;
  solution: string;
  contribution: string;
  implementation: string[];
  challenges: string[];
  outcomes: string[];
  verification: string;
  tech: string[];
  screenshot?: string;
  screenshotAlt?: string;
  live?: string;
  github?: string;
  architecture: {
    caption: string;
    nodes: ArchitectureNode[];
    edges: ArchitectureEdge[];
  };
}

export type SkillCategory =
  | 'Languages'
  | 'Backend'
  | 'Frontend'
  | 'Databases'
  | 'Tools & Infrastructure';

export interface SkillItem {
  id: string;
  name: string;
  category: SkillCategory;
  status: 'used' | 'learning';
  usage: string;
  experience: string;
  projects: string[];
}

export interface SkillDrawer {
  title: SkillCategory;
  accent: 'red' | 'blue' | 'yellow' | 'ink';
  summary: string;
  skills: SkillItem[];
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  type: string;
  period: string;
  summary: string;
  highlights: string[];
  tech: string[];
}

export type AchievementCategory =
  | 'Finalist'
  | 'Participant'
  | 'Submitted project'
  | 'Personal project';

export interface Achievement {
  num: string;
  id: string;
  title: string;
  note: string;
  category: AchievementCategory;
  tone: 'red' | 'blue' | 'yellow';
  evidenceLabel?: string;
  evidenceUrl?: string;
}

const _envSite =
  (typeof process !== 'undefined' && process.env?.SITE_URL) ||
  (typeof import.meta !== 'undefined' &&
    (import.meta as { env?: Record<string, string | undefined> }).env?.VITE_SITE_URL) ||
  '';
export const SITE_ORIGIN = (_envSite.trim() || 'https://ritesh.dev').replace(/\/+$/, '');

export const PROFILE = {
  name: 'Ritesh Choubey',
  fullName: 'Ritesh Kumar Choubey',
  role: 'Backend Developer',
  heroIntro:
    'Backend developer building reliable APIs, real-time systems and practical digital products. My current backend learning track is Python and FastAPI.',
  email: '7009allthings@gmail.com',
  linkedin: 'https://www.linkedin.com/in/riteshkumarchoubey/',
  github: 'https://github.com/Ritesh7009',
  base: 'Bhopal, Madhya Pradesh, India',
  degree: 'B.Tech CSE (IoT) · 2024–2028',
  institute: 'Samrat Ashok Technological Institute, Vidisha',
  graduation: '2028',
  cgpa: '7.3',
  resumePath: '/Ritesh_Choubey_Resume.pdf',
  coursework: [
    'DBMS',
    'Operating Systems for IoT',
    'AI & ML',
    'Foundation of Data Science',
    'Ad-hoc & Sensor Networks',
    'Microprocessor & Microcontroller',
    'Communication Systems',
  ],
} as const;

export const EXPERIENCE: ExperienceItem[] = [
  {
    id: '3skill-intern',
    role: 'Full Stack Developer Intern',
    company: '3skill',
    type: 'Remote Internship',
    period: 'Nov 2025 – Jan 2026',
    summary:
      'Built and integrated frontend UI views and backend REST APIs during a remote internship.',
    highlights: [
      'Implemented REST API endpoints and JWT-based authentication flows using Node.js, Express.js, and MongoDB.',
      'Integrated React views against backend API contracts across responsive web screens.',
      'Collaborated remotely on full-stack features covering UI state, request validation, and persistence.',
    ],
    tech: ['React', 'Node.js', 'Express.js', 'MongoDB', 'JWT'],
  },
];

export const PROJECTS: Project[] = [
  {
    id: 'mandisaathi',
    num: '01',
    title: 'MandiSaathi',
    subtitle: 'Voice search for mandi prices',
    kind: 'Agricultural Market Intelligence · Live',
    status: 'Live deployment',
    featured: true,
    desc: 'Voice-first multilingual agricultural market intelligence platform enabling Indian farmers to query official APMC mandi prices in Hindi, Punjabi, and English.',
    overview:
      'MandiSaathi bridges official Agmarknet mandi price data and farmers who prefer spoken queries in regional languages. Its active production runtime uses TypeScript on Node.js and Express with PostgreSQL 16, versioned Drizzle SQL migrations, Gnani AI speech pipelines, and an offline-capable React PWA. The earlier Java/Spring Boot implementation is retained as legacy code.',
    problem:
      'Smallholder farmers face language barriers on text-heavy government portals and lose margin to inter-mandi price dispersion without timely local rate comparisons.',
    solution:
      'A voice-first web app backed by scheduled Agmarknet delta ingestion, district-aware market resolution, same-date cross-mandi comparison, and offline IndexedDB caching for low-connectivity rural regions.',
    contribution:
      'Built the agricultural data ingestion, Gnani speech integration, market resolution, grievance intake and PWA offline caching. The active backend uses Node.js/Express; the earlier Spring Boot implementation is retained for historical reference.',
    implementation: [
      'Gnani STT/TTS voice pipeline with recorded audio, text fallback, and explicit language coverage.',
      'Scheduled official Agmarknet ingestion from data.gov.in with versioned Drizzle SQL migrations for PostgreSQL.',
      'Real recorded audio with cancellation, microphone testing, and text fallback.',
      'Comparable mandi prices require matching dates, varieties, units and provenance; absent live data is disclosed.',
      'IndexedDB caching for verified data and a durable PostgreSQL grievance tracking workflow.',
    ],
    challenges: [
      'Preventing silent market substitution when a spoken district query maps to only one reporting APMC yard.',
      'Handling missing upstream speech or market data without inventing transcripts or prices.',
      'Keeping public price lookup functional on unstable rural connections via Service Worker allowlists and IndexedDB.',
    ],
    outcomes: [
      'Live web application with verified-data offline caching and explicit unavailable-data states.',
    ],
    verification:
      'Live deployment at mandisaathi.ai.studio; the public repository documents the active TypeScript runtime and archived Spring Boot implementation. No latency or accuracy metrics are claimed.',
    tech: [
      'Node.js 22',
      'Express.js',
      'PostgreSQL 16',
      'Drizzle ORM',
      'React 19',
      'TypeScript',
      'Tailwind CSS',
      'PWA / IndexedDB',
      'Gnani AI',
      'Docker',
    ],
    screenshot: '/projects/mandisaathi.webp',
    screenshotAlt: 'MandiSaathi live interface showing multilingual voice search and APMC mandi prices',
    live: 'https://mandisaathi.ai.studio/',
    github: 'https://github.com/Ritesh7009/MandiSaathi',
    architecture: {
      caption: 'Voice query, ingestion, and offline caching flow across MandiSaathi.',
      nodes: [
        { id: 'pwa', label: 'React 19 PWA', sublabel: 'IndexedDB · SW', tone: 'yellow' },
        { id: 'api', label: 'Node.js / Express', sublabel: 'TypeScript REST API', tone: 'blue' },
        { id: 'gnani', label: 'Gnani AI', sublabel: 'STT / TTS · Bounded', tone: 'red' },
        { id: 'db', label: 'PostgreSQL 16', sublabel: 'Drizzle migrations', tone: 'ink' },
        { id: 'ag', label: 'Agmarknet Feed', sublabel: 'Scheduled ingestion', tone: 'paper' },
      ],
      edges: [
        { from: 'pwa', to: 'api', label: 'Audio / JSON' },
        { from: 'api', to: 'gnani', label: 'STT / TTS' },
        { from: 'api', to: 'db', label: 'SQL' },
        { from: 'ag', to: 'api', label: 'Scheduled' },
      ],
    },
  },
  {
    id: 'netawatch',
    num: '02',
    title: 'NetaWatch',
    subtitle: 'Tracking India’s Lok Sabha MPs',
    kind: 'Civic Intelligence Observatory · Live',
    status: 'Live deployment',
    featured: true,
    desc: 'Civic intelligence observatory tracking India’s 543 Lok Sabha MPs across financial disclosures, judicial records, parliamentary attendance, and constituency GIS data.',
    overview:
      'NetaWatch consolidates fragmented parliamentary filings, election affidavits, attendance records, and constituency geometry into a searchable public evidence dashboard covering all 543 Lok Sabha MPs.',
    problem:
      'Public parliamentary attendance, election affidavits, and constituency records live across fragmented filings that are hard for citizens to compare.',
    solution:
      'An interactive multi-tab dossier dashboard with constituency GIS maps, structured comparison views, an Express.js API gateway with rate limiting, and ARIA-anchored WebMCP navigation hooks.',
    contribution:
      'Built the interactive frontend modules, Express API gateway with rate limiting, D3/TopoJSON constituency visualizations, and ARIA-anchored WebMCP navigation hooks.',
    implementation: [
      '543 Lok Sabha MP dossiers spanning financial disclosures, judicial ledgers, attendance, and dynasty radar.',
      'D3 and TopoJSON constituency vector maps paired with Recharts financial comparisons.',
      'Express.js backend gateway with express-rate-limit protection.',
      'ARIA-anchored tab and selection contracts exposing structured deck navigation for WebMCP agents.',
    ],
    challenges: [
      'Structuring multi-tab dossier state with explicit ARIA tab/selection contracts so WebMCP browser agents can navigate reliably.',
      'Rendering 543-constituency vector maps and comparative financial ledgers without layout jank.',
    ],
    outcomes: [
      'Live civic intelligence deployment serving public constituency and parliamentary comparison views.',
    ],
    verification:
      'Live deployment verified at netawatch.ai.studio with public source code on GitHub. All 543 Lok Sabha constituencies are represented in the dataset structure; no external user-count metrics are claimed.',
    tech: [
      'React 19',
      'TypeScript',
      'Vite 6',
      'Tailwind CSS',
      'Express.js',
      'D3',
      'TopoJSON',
      'Recharts',
      'GSAP',
      'WebMCP',
    ],
    screenshot: '/projects/netawatch.webp',
    screenshotAlt: 'NetaWatch live parliamentary evidence dashboard showing MP search and audit cards',
    live: 'https://netawatch.ai.studio/',
    github: 'https://github.com/Ritesh7009/netawatch',
    architecture: {
      caption: 'Civic dossier rendering, rate-limited API gateway, and WebMCP navigation contracts.',
      nodes: [
        { id: 'ui', label: 'React 19 + D3', sublabel: 'TopoJSON · Recharts', tone: 'yellow' },
        { id: 'mcp', label: 'ARIA / WebMCP', sublabel: 'Structured Nav', tone: 'red' },
        { id: 'gw', label: 'Express Gateway', sublabel: 'Rate Limited', tone: 'blue' },
        { id: 'data', label: 'MP Dossiers', sublabel: '543 Constituencies', tone: 'ink' },
      ],
      edges: [
        { from: 'ui', to: 'mcp', label: 'Contracts' },
        { from: 'ui', to: 'gw', label: 'HTTPS' },
        { from: 'gw', to: 'data', label: 'Query' },
      ],
    },
  },
  {
    id: 'kisansarthi',
    num: '03',
    title: 'KisanSarthi',
    subtitle: 'Real-time mandi queues',
    kind: 'APMC Procurement Platform · SIH 2026',
    status: 'SIH 2026 · Live demo',
    featured: true,
    desc: 'Smart APMC procurement and dynamic queue management platform for digital farmer slot booking, live token updates, and weighbridge workflows.',
    overview:
      'KisanSarthi coordinates farmer slot booking, QR gate passes, real-time token queues, and two-stage weighbridge accounting for APMC procurement centers, built for Smart India Hackathon 2026 (Problem Statement SIH26032).',
    problem:
      'Manual grain procurement centers suffer from multi-hour truck queues, distress sales, and opaque weighbridge deductions.',
    solution:
      'A Spring Boot + PostgreSQL + Redis backend with distributed queue coordination, an Express WebSocket proxy pushing live token state, and an offline-capable React portal for gate operators and farmers.',
    contribution:
      'Designed the Spring Boot procurement backend, PostgreSQL + Flyway schema, Redis hot cache/locks, Express WebSocket proxy, and offline-capable React portal.',
    implementation: [
      'Kisan ID + OTP authentication with JWT-secured API routes and QR gate passes.',
      'Redis-backed hot queue cache and throttling paired with PostgreSQL 16 and Flyway migrations.',
      'Express WebSocket proxy pushing real-time queue and token transitions to connected screens.',
      'Two-stage weighment and Fair Average Quality (FAQ) deduction ledger.',
      'IndexedDB caching to keep gate verification usable during intermittent connectivity.',
    ],
    challenges: [
      'Coordinating concurrent token issuance and weighbridge state transitions without double-booking mandi capacity.',
      'Keeping gate verification functional in intermittent connectivity zones with IndexedDB caching.',
    ],
    outcomes: [
      'Built and submitted for Smart India Hackathon 2026 (Problem Statement SIH26032) with live demo deployment.',
    ],
    verification:
      'Submitted under SIH 2026 (SIH26032) with public source code on GitHub and live demo at kisansarthi.ai.studio. No unverified wait-time reduction percentages are claimed.',
    tech: [
      'Java 21',
      'Spring Boot 3',
      'Spring Security',
      'JWT',
      'PostgreSQL 16',
      'Redis 7',
      'Flyway',
      'Express.js',
      'WebSockets',
      'React 19',
      'Docker',
    ],
    screenshot: '/projects/kisansarthi.webp',
    screenshotAlt: 'KisanSarthi live farmer login and APMC digital token portal',
    live: 'https://kisansarthi.ai.studio/',
    github: 'https://github.com/Ritesh7009/KisanSarthi',
    architecture: {
      caption: 'Concurrent slot booking, Redis queue locks, and WebSocket token broadcasts.',
      nodes: [
        { id: 'portal', label: 'React 19 Portal', sublabel: 'QR Pass · IndexedDB', tone: 'yellow' },
        { id: 'ws', label: 'Express WS Proxy', sublabel: 'Live Token Stream', tone: 'red' },
        { id: 'sb', label: 'Spring Boot 3', sublabel: 'Security · JWT', tone: 'blue' },
        { id: 'redis', label: 'Redis 7', sublabel: 'Hot Queue · Locks', tone: 'red' },
        { id: 'pg', label: 'PostgreSQL 16', sublabel: 'Flyway · Ledger', tone: 'ink' },
      ],
      edges: [
        { from: 'portal', to: 'ws', label: 'WebSocket' },
        { from: 'portal', to: 'sb', label: 'REST / JWT' },
        { from: 'sb', to: 'redis', label: 'Locks' },
        { from: 'sb', to: 'pg', label: 'ACID' },
        { from: 'redis', to: 'ws', label: 'State' },
      ],
    },
  },
  {
    id: 'reposentry-ai',
    num: '04',
    title: 'RepoSentry AI',
    subtitle: 'Code review in GitLab CI',
    kind: 'Developer Tooling · Static Analysis',
    status: 'Private repository',
    featured: true,
    desc: 'Developer tooling project combining automated code analysis, static analysis integration, and AI-assisted remediation suggestions inside GitLab workflows.',
    overview:
      'RepoSentry AI connects automated static code analysis directly into GitLab CI merge-request pipelines so teams receive structured, finding-grounded remediation feedback without leaving their review workflow.',
    problem:
      'Reviewing pull/merge requests manually often misses recurring static-analysis issues or slows down developer remediation.',
    solution:
      'An automated CI inspection pipeline that runs static checks inside GitLab stages and attaches structured AI-assisted remediation hints grounded in each flagged finding.',
    contribution:
      'Built the automated code inspection pipeline connecting static analysis checks with structured remediation feedback in GitLab CI.',
    implementation: [
      'GitLab CI pipeline stage executing automated static code analysis on merge requests.',
      'Finding normalization layer transforming tool diagnostics into structured remediation context.',
      'AI-assisted remediation suggestions grounded in flagged static-analysis findings.',
    ],
    challenges: [
      'Surfacing actionable remediation hints directly from static analysis findings without drowning developers in noise.',
      'Integrating analysis checks cleanly into automated GitLab workflow stages.',
    ],
    outcomes: [
      'Repository and live deployment are private/unlinked; architectural summary provided.',
    ],
    verification:
      'Private repository with no public live URL or public test report. Case study intentionally excludes screenshots, benchmark numbers, and repository links.',
    tech: ['Developer Tooling', 'Static Analysis', 'AI Remediation', 'GitLab CI'],
    architecture: {
      caption: 'Automated static-analysis and remediation feedback loop in GitLab CI.',
      nodes: [
        { id: 'mr', label: 'GitLab MR', sublabel: 'Push / Diff Event', tone: 'paper' },
        { id: 'ci', label: 'GitLab CI Stage', sublabel: 'Pipeline Runner', tone: 'blue' },
        { id: 'sa', label: 'Static Analysis', sublabel: 'Rule Diagnostics', tone: 'ink' },
        { id: 'ai', label: 'AI Remediation', sublabel: 'Grounded Hints', tone: 'red' },
      ],
      edges: [
        { from: 'mr', to: 'ci', label: 'Trigger' },
        { from: 'ci', to: 'sa', label: 'Scan' },
        { from: 'sa', to: 'ai', label: 'Findings' },
        { from: 'ai', to: 'mr', label: 'Feedback' },
      ],
    },
  },
  {
    id: 'nicsys-tea',
    num: '05',
    title: 'NICSYS Tea',
    subtitle: 'Tea storefront and checkout',
    kind: 'Client E-commerce · Live',
    status: 'Live client site',
    featured: true,
    desc: 'Client e-commerce storefront built directly with the tea brand owner, covering product presentation, order flow, and Razorpay checkout integration.',
    overview:
      'Built directly with the NICSYS Tea brand owner to take their tea catalog online with cohesive packaging alignment, straightforward order placement, and Razorpay payment integration.',
    problem:
      'The tea brand needed a dedicated online storefront and cohesive product identity to handle direct customer orders instead of relying solely on offline sales.',
    solution:
      'A direct-to-consumer storefront translating the brand’s physical pack variants into a clean browsing, ordering, and Razorpay checkout flow.',
    contribution:
      'Worked directly with the owner to translate business requirements into the product storefront, order placement flow, Razorpay payment integration, and packaging.',
    implementation: [
      'Product catalog presentation aligned with physical tea pack variants and sizing.',
      'Customer order placement flow with direct Razorpay payment integration.',
      'Delivered storefront alongside brand identity and packaging requirements.',
    ],
    challenges: [
      'Aligning online product variants, pack sizing, and checkout expectations with the owner’s physical packaging workflow.',
    ],
    outcomes: [
      'Live client storefront deployed at nicsys.ai.studio.',
    ],
    verification:
      'Live storefront verified at nicsys.ai.studio. Source repository is not public and no confidential sales or conversion metrics are published.',
    tech: ['E-commerce', 'Frontend', 'Order Management', 'Razorpay'],
    screenshot: '/projects/nicsys-tea.webp',
    screenshotAlt: 'NICSYS Tea live e-commerce hero storefront displaying product showcase and shop actions',
    live: 'https://nicsys.ai.studio/',
    architecture: {
      caption: 'Direct-to-consumer browsing, order placement, and Razorpay checkout flow.',
      nodes: [
        { id: 'sf', label: 'Storefront UI', sublabel: 'Catalog · Variants', tone: 'yellow' },
        { id: 'ord', label: 'Order Flow', sublabel: 'Cart · Sizing', tone: 'blue' },
        { id: 'pay', label: 'Razorpay', sublabel: 'Checkout Gateway', tone: 'red' },
      ],
      edges: [
        { from: 'sf', to: 'ord', label: 'Select' },
        { from: 'ord', to: 'pay', label: 'Pay' },
      ],
    },
  },
  {
    id: 'shopaura',
    num: '06',
    title: 'ShopAura',
    subtitle: 'Social shopping app design',
    kind: 'UI/UX Concept · Figma',
    status: 'UI/UX concept complete',
    featured: false,
    desc: 'UI/UX concept for a social shopping app helping users discover viral outfits and curated looks from social feeds.',
    overview:
      'ShopAura is a mobile commerce UI/UX concept focused on turning outfit inspiration from short-form social feeds into fast, uncluttered product discovery and curation.',
    problem:
      'Finding exact apparel items spotted in short-form social feeds usually requires manual screenshot searching across multiple stores.',
    solution:
      'A mobile-first Figma flow connecting social discovery feeds directly to curated outfit breakdowns and streamlined product cards.',
    contribution:
      'Designed the end-to-end mobile discovery, outfit curation, and product flow in Figma.',
    implementation: [
      'Mobile feed-to-product discovery screens designed in Figma.',
      'Curated outfit breakdown cards balancing visual density and quick browsing.',
      'End-to-end navigation flow covering discovery, curation, and product detail views.',
    ],
    challenges: [
      'Keeping outfit discovery fast without cluttering mobile product cards.',
    ],
    outcomes: [
      'UI/UX design complete; no public repository or live deployment.',
    ],
    verification:
      'Concept design only — no production backend, public repository, or live deployment is claimed.',
    tech: ['UI/UX', 'Figma', 'Mobile App'],
    architecture: {
      caption: 'Figma mobile user flow from social discovery to product browsing.',
      nodes: [
        { id: 'feed', label: 'Social Feed', sublabel: 'Outfit Discovery', tone: 'paper' },
        { id: 'cur', label: 'Look Curation', sublabel: 'Tagged Pieces', tone: 'yellow' },
        { id: 'shop', label: 'Product View', sublabel: 'Mobile Card Flow', tone: 'ink' },
      ],
      edges: [
        { from: 'feed', to: 'cur', label: 'Tap Look' },
        { from: 'cur', to: 'shop', label: 'Browse' },
      ],
    },
  },
];

export const SKILL_DRAWERS: SkillDrawer[] = [
  {
    title: 'Languages',
    accent: 'red',
    summary: 'Core backend, web, and query languages — plus Python as a current learning focus.',
    skills: [
      {
        id: 'python',
        name: 'Python',
        category: 'Languages',
        status: 'learning',
        usage: 'Currently exploring Python for backend services, scripting, and AI-powered backend workflows.',
        experience: 'Learning in progress — no completed production projects claimed yet.',
        projects: ['Current learning focus'],
      },
      {
        id: 'java',
        name: 'Java',
        category: 'Languages',
        status: 'used',
        usage: 'Java 21 experience in Spring Boot domain services and data structures.',
        experience: 'Core language across academic coursework and shipped Spring Boot backend systems.',
        projects: ['MandiSaathi (legacy backend)', 'KisanSarthi'],
      },
      {
        id: 'typescript',
        name: 'TypeScript',
        category: 'Languages',
        status: 'used',
        usage: 'Strict typed React frontends, Express APIs, and 2D canvas game engines.',
        experience: 'Used across modern full-stack projects and this portfolio codebase.',
        projects: ['MandiSaathi', 'NetaWatch', 'KisanSarthi', 'Portfolio'],
      },
      {
        id: 'javascript',
        name: 'JavaScript',
        category: 'Languages',
        status: 'used',
        usage: 'Used across full-stack internship tasks, Express proxy gateways, and interactive browser apps.',
        experience: 'Applied professionally during the 3skill remote internship.',
        projects: ['3skill Internship', 'NetaWatch'],
      },
      {
        id: 'sql',
        name: 'SQL',
        category: 'Languages',
        status: 'used',
        usage: 'Schema design, Flyway migrations, analytical queries, and indexed relational lookups.',
        experience: 'Applied across PostgreSQL and SQLite backed applications.',
        projects: ['MandiSaathi', 'KisanSarthi', 'Portfolio'],
      },
    ],
  },
  {
    title: 'Backend',
    accent: 'blue',
    summary: 'REST APIs, real-time WebSocket services, and auth workflows.',
    skills: [
      {
        id: 'fastapi',
        name: 'FastAPI',
        category: 'Backend',
        status: 'learning',
        usage: 'Currently learning FastAPI for building typed Python REST APIs and async AI service endpoints.',
        experience: 'Learning in progress — expanding beyond Java and Node.js.',
        projects: ['Current learning focus'],
      },
      {
        id: 'spring-boot',
        name: 'Spring Boot',
        category: 'Backend',
        status: 'used',
        usage: 'Production REST APIs, scheduled ingestion, Spring Security, and JPA persistence in Java 21.',
        experience: 'Built experience in KisanSarthi and the legacy MandiSaathi implementation.',
        projects: ['MandiSaathi (legacy backend)', 'KisanSarthi'],
      },
      {
        id: 'nodejs',
        name: 'Node.js',
        category: 'Backend',
        status: 'used',
        usage: 'Backend runtime for this portfolio API, proxy servers, and 3skill internship services.',
        experience: 'Used in both internship work and deployed full-stack apps.',
        projects: ['MandiSaathi', 'Portfolio', '3skill Internship', 'NetaWatch'],
      },
      {
        id: 'expressjs',
        name: 'Express.js',
        category: 'Backend',
        status: 'used',
        usage: 'REST APIs, rate-limiting middleware, validation, and reverse-proxy gateways.',
        experience: 'Used for API gateways, WebSocket proxies, and contact/leaderboard endpoints.',
        projects: ['MandiSaathi', 'Portfolio', 'NetaWatch', 'KisanSarthi'],
      },
      {
        id: 'rest-apis',
        name: 'REST APIs',
        category: 'Backend',
        status: 'used',
        usage: 'Versioned JSON APIs, structured error contracts, input validation, and pagination.',
        experience: 'Designed and integrated across full-stack projects and internship work.',
        projects: ['MandiSaathi', 'KisanSarthi', '3skill Internship', 'Portfolio'],
      },
      {
        id: 'websockets',
        name: 'WebSockets',
        category: 'Backend',
        status: 'used',
        usage: 'Real-time procurement token updates and live queue synchronization.',
        experience: 'Implemented behind an Express WebSocket proxy in KisanSarthi.',
        projects: ['KisanSarthi'],
      },
    ],
  },
  {
    title: 'Frontend',
    accent: 'yellow',
    summary: 'Accessible, responsive interfaces supporting backend products.',
    skills: [
      {
        id: 'react',
        name: 'React',
        category: 'Frontend',
        status: 'used',
        usage: 'Component-driven UIs, accessible dialogs, and interactive dashboards in React 19.',
        experience: 'Used across internship deliverables and all shipped web applications.',
        projects: ['MandiSaathi', 'NetaWatch', 'KisanSarthi', '3skill Internship', 'Portfolio'],
      },
      {
        id: 'tailwind',
        name: 'Tailwind CSS',
        category: 'Frontend',
        status: 'used',
        usage: 'Design-token styling and responsive layouts across all shipped web applications.',
        experience: 'Paired with custom editorial CSS tokens across projects.',
        projects: ['MandiSaathi', 'NetaWatch', 'KisanSarthi', 'Portfolio'],
      },
      {
        id: 'html',
        name: 'HTML',
        category: 'Frontend',
        status: 'used',
        usage: 'Semantic landmarks, accessible forms, ARIA states, and SEO structured metadata.',
        experience: 'Core web foundation applied across client and personal projects.',
        projects: ['3skill Internship', 'Portfolio'],
      },
      {
        id: 'css',
        name: 'CSS',
        category: 'Frontend',
        status: 'used',
        usage: 'Custom themes, keyframe animations, reduced-motion guards, and responsive grids.',
        experience: 'Used directly for editorial layout polish and print-ready styles.',
        projects: ['3skill Internship', 'Portfolio'],
      },
    ],
  },
  {
    title: 'Databases',
    accent: 'ink',
    summary: 'Relational storage, migrations, caching, and embedded persistence.',
    skills: [
      {
        id: 'postgresql',
        name: 'PostgreSQL',
        category: 'Databases',
        status: 'used',
        usage: 'Primary relational database with Flyway versioned migrations and transactional writes.',
        experience: 'Used as the primary datastore for MandiSaathi and KisanSarthi.',
        projects: ['MandiSaathi', 'KisanSarthi'],
      },
      {
        id: 'redis',
        name: 'Redis',
        category: 'Databases',
        status: 'used',
        usage: 'Hot queue caching and distributed coordination for live procurement centers.',
        experience: 'Used for queue throttling and token state in KisanSarthi.',
        projects: ['KisanSarthi'],
      },
      {
        id: 'sqlite',
        name: 'SQLite',
        category: 'Databases',
        status: 'used',
        usage: 'Embedded persistent storage via Node’s built-in node:sqlite in this portfolio backend.',
        experience: 'Powers contact submissions and arcade leaderboard scores locally.',
        projects: ['Portfolio'],
      },
      {
        id: 'mongodb',
        name: 'MongoDB',
        category: 'Databases',
        status: 'used',
        usage: 'Document storage used alongside Node.js and Express.js during the 3skill internship.',
        experience: 'Applied in remote full-stack internship tasks.',
        projects: ['3skill Internship'],
      },
    ],
  },
  {
    title: 'Tools & Infrastructure',
    accent: 'red',
    summary: 'Containers, version control, API verification, and daily Linux tooling.',
    skills: [
      {
        id: 'git',
        name: 'Git',
        category: 'Tools & Infrastructure',
        status: 'used',
        usage: 'Branch workflows, clean commits, and release management across solo and team repos.',
        experience: 'Daily version control across all repositories.',
        projects: ['All repositories'],
      },
      {
        id: 'github',
        name: 'GitHub',
        category: 'Tools & Infrastructure',
        status: 'used',
        usage: 'Source hosting, issue tracking, and GitHub Actions CI workflows.',
        experience: 'Primary public code host at github.com/Ritesh7009.',
        projects: ['MandiSaathi', 'NetaWatch', 'KisanSarthi', 'Portfolio'],
      },
      {
        id: 'docker',
        name: 'Docker',
        category: 'Tools & Infrastructure',
        status: 'used',
        usage: 'Multi-stage Dockerfiles and Docker Compose stacks for backend, DB, and frontend services.',
        experience: 'Used to package full-stack apps reproducibly.',
        projects: ['MandiSaathi', 'KisanSarthi', 'Portfolio'],
      },
      {
        id: 'linux',
        name: 'Linux',
        category: 'Tools & Infrastructure',
        status: 'used',
        usage: 'Daily Ubuntu development environment, shell scripting, and container runtime debugging.',
        experience: 'Primary development OS for backend and container workflows.',
        projects: ['Development & Deployment'],
      },
      {
        id: 'postman',
        name: 'Postman',
        category: 'Tools & Infrastructure',
        status: 'used',
        usage: 'Testing REST endpoints, auth headers, validation errors, and rate-limit edge cases.',
        experience: 'Used during API development and debugging.',
        projects: ['MandiSaathi', 'KisanSarthi', 'Portfolio'],
      },
    ],
  },
];

export const ACHIEVEMENTS: Achievement[] = [
  {
    num: '01',
    id: 'algoverse-2024',
    title: 'Algoverse 2024 — Finalist',
    note: 'Microsoft Office, Noida · Built the GigIdentity digital identity concept.',
    category: 'Finalist',
    tone: 'red',
  },
  {
    num: '02',
    id: 'smart-india-hackathon',
    title: 'Smart India Hackathon 2026',
    note: 'Problem Statement SIH26032 · Built the KisanSarthi APMC procurement platform.',
    category: 'Participant',
    tone: 'blue',
    evidenceLabel: 'View KisanSarthi repo ↗',
    evidenceUrl: 'https://github.com/Ritesh7009/KisanSarthi',
  },
  {
    num: '03',
    id: 'hackathons-5plus',
    title: '5+ Hackathons',
    note: 'Built and shipped full-stack prototypes across 5+ hackathon events.',
    category: 'Participant',
    tone: 'blue',
    evidenceLabel: 'GitHub profile ↗',
    evidenceUrl: 'https://github.com/Ritesh7009',
  },
  {
    num: '04',
    id: 'gigidentity',
    title: 'GigIdentity',
    note: 'Submitted concept platform helping gig workers and freelancers organize and retrieve verified records.',
    category: 'Submitted project',
    tone: 'yellow',
  },
  {
    num: '05',
    id: 'vessel',
    title: 'Vessel',
    note: 'AI-assisted emotional wellness concept (Figma) estimating emotional depletion from wearable and behavioral signals.',
    category: 'Personal project',
    tone: 'yellow',
  },
];
