export interface HackerDiscipline {
  id: string;
  index: string;
  code: string;
  title: string;
  subtitle: string;
  command: string;
  clearance: string;
  summary: string;
  operations: string[];
  arsenal: string[];
}

export interface BlackCardItem {
  id: string;
  edition: string;
  network: 'VISA' | 'HUMO';
  number: string;
  lastFour: string;
  holder: string;
  memberSince: string;
  note: string;
}

export interface SocialLinkItem {
  id: string;
  platform: string;
  handle: string;
  url: string;
  description: string;
  actionLabel: string;
  copyValue?: string;
}

export const PROFILE = {
  firstName: 'Abbos',
  lastName: 'Abdurazokov',
  fullName: 'Abbos Abdurazokov',
  handle: 'samcyber911',
  roleEn: 'Cybersecurity · Full-Stack & Motion Architect',
  email: 'samcyber911@gmail.com',
  telegramUser: '@incsuz',
  telegramChannel: '@vsf_lvl',
  instagramHandle: '@abdurazokov_uz',
  linkedinHandle: 'abbos-abdurazoqov-331080406',
  youtubeHandle: '@abdurozoqov_edits',
  portraitSrc: '/assets/aistudio/Gemini_Generated_Image__2__efe8b70d.jpeg',
  avatarSrc: '/assets/aistudio/image__2__396d0c1a.jpg',
  emblemSrc: '/assets/aistudio/gerb_emblem.png',
};

export const SHOWREEL_TAGS = [
  'CYBERSECURITY',
  'WEB DEVELOPMENT',
  'MOBILE APPS',
  'BOT ENGINEERING',
  'AI VIDEO & MOTION',
  'MOBILE CINEMATOGRAPHY',
  'MARKET TRADING',
] as const;

export const HACKER_DISCIPLINES: HackerDiscipline[] = [
  {
    id: 'cybersecurity',
    index: '01',
    code: 'SEC_OPS',
    title: 'Cybersecurity',
    subtitle: 'Red-Team Audit · Threat Recon · Zero-Trust Hardening',
    command: 'abbos@sec:~$ ./audit --target perimeter --deep',
    clearance: 'ROOT / PENTEST',
    summary:
      'Penetration testing, web/API vulnerability auditing, packet inspection, and cryptographic session hardening for production systems.',
    operations: [
      'OWASP Top-10, SQLi, XSS, and auth bypass exploitation checks',
      'Network traffic analysis, port recon, and firewall hardening',
      'Encrypted token pipelines and bot/server perimeter defense',
    ],
    arsenal: ['Kali Linux', 'Burp Suite', 'Nmap', 'Wireshark', 'OWASP ZAP'],
  },
  {
    id: 'web-development',
    index: '02',
    code: 'WEB_ENG',
    title: 'Web Development',
    subtitle: 'Full-Stack Architecture · High-Speed SPA · Kinetic UI',
    command: 'abbos@dev:~$ npm run build --target 60fps',
    clearance: 'FULL-STACK',
    summary:
      'End-to-end engineering of resilient React, TypeScript, and Node.js applications with 60fps Canvas & motion interfaces.',
    operations: [
      'Modular React 19 + TypeScript frontends with crisp dark UI systems',
      'REST / WebSocket API architecture and database modeling',
      'Sub-16ms GPU compositor and Canvas 2D performance tuning',
    ],
    arsenal: ['TypeScript', 'React 19', 'Node.js', 'Next.js', 'Tailwind CSS'],
  },
  {
    id: 'mobile-apps',
    index: '03',
    code: 'MOB_APP',
    title: 'Mobile Apps',
    subtitle: 'iOS & Android · Native Gestures · Offline-First',
    command: 'abbos@mobile:~$ npx react-native run-release',
    clearance: 'IOS / ANDROID',
    summary:
      'Cross-platform iOS and Android applications featuring biometric security, fluid 60fps gestures, and reliable offline caching.',
    operations: [
      'Unified React Native builds shipped for App Store & Play Market',
      'Fluid gesture choreography with Reanimated & native bridges',
      'Local SQLite persistence, push alerts, and payment integration',
    ],
    arsenal: ['React Native', 'Expo', 'Reanimated', 'SQLite', 'Swift / Kotlin'],
  },
  {
    id: 'bot-engineering',
    index: '04',
    code: 'BOT_AUTO',
    title: 'Bot Engineering',
    subtitle: 'Telegram Bots · Mini Apps · Task Automation',
    command: 'abbos@bot:~$ node cluster.ts --webhook tls',
    clearance: 'AUTOMATION',
    summary:
      'High-throughput Telegram bots, interactive WebApp storefronts, payment flows, scrapers, and automated business pipelines.',
    operations: [
      'Telegram Bot API & Mini Apps with instant inline checkout',
      'Real-time TLS webhooks, admin dashboards, and queue workers',
      'Automated data scraping, API syncing, and scheduled reporting',
    ],
    arsenal: ['Grammy', 'Node.js', 'Telegram WebApp', 'Redis', 'PostgreSQL'],
  },
  {
    id: 'ai-video',
    index: '05',
    code: 'AI_MOTION',
    title: 'AI Video & Motion',
    subtitle: 'Generative AI · Showreels · Visual FX',
    command: 'abbos@studio:~$ render-ai --pipeline kinetic --fps 60',
    clearance: 'GEN-MEDIA',
    summary:
      'High-impact generative AI commercials, kinetic typography showreels, seamless frame morphing, and precision SFX editing.',
    operations: [
      'Neural video synthesis, stylized frame interpolation, and 4K upscale',
      'Beat-synced motion graphics and high-contrast color grading',
      'Dynamic brand intros and visual FX showreels',
    ],
    arsenal: ['Runway / Kling', 'After Effects', 'ComfyUI', 'Premiere Pro'],
  },
  {
    id: 'mobile-cinematography',
    index: '06',
    code: 'CAM_REEL',
    title: 'Mobile Cinematography',
    subtitle: 'Handheld Framing · Reels / Shorts · Dynamic Cuts',
    command: 'abbos@lens:~$ grade-footage --log-c --aspect 9:16',
    clearance: 'VISUAL CRAFT',
    summary:
      'Cinematic smartphone shooting, lighting composition, speed-ramping, and high-retention vertical Reels & Shorts production.',
    operations: [
      'Dynamic framing, gimbal movement, and controlled studio lighting',
      'Speed-ramps, match-cuts, and clean sound design',
      'Conversion-focused vertical storytelling for personal & commercial brands',
    ],
    arsenal: ['iPhone Pro Log', 'DaVinci Resolve', 'CapCut', 'Premiere Pro'],
  },
  {
    id: 'market-trading',
    index: '07',
    code: 'MKT_FLOW',
    title: 'Market Trading',
    subtitle: 'Liquidity Structure · Orderflow · Risk Discipline',
    command: 'abbos@desk:~$ scan-orderflow --session ny --risk 1%',
    clearance: 'EXECUTION',
    summary:
      'Systematic market execution driven by liquidity sweeps, higher-timeframe structure, and strict risk-to-reward capital protection.',
    operations: [
      'Smart Money Concepts (SMC), FVG mapping, and session liquidity',
      'Hard Stop-Loss rules with <= 1% max risk per setup',
      'Structured trade journaling and disciplined execution review',
    ],
    arsenal: ['TradingView', 'Orderflow', 'Price Action', 'Risk Matrix'],
  },
];

export const BLACK_CARDS: BlackCardItem[] = [
  {
    id: 'card-visa',
    edition: 'CENTURION BLACK · I',
    network: 'VISA',
    number: '4916 9903 6031 9245',
    lastFour: '9245',
    holder: 'А.А',
    memberSince: '24',
    note: 'International USD / FX settlements',
  },
  {
    id: 'card-humo',
    edition: 'CENTURION BLACK · II',
    network: 'HUMO',
    number: '9860 0303 3313 6145',
    lastFour: '6145',
    holder: 'А.А',
    memberSince: '24',
    note: 'Instant national HUMO transfers',
  },
];

export const SOCIAL_LINKS: SocialLinkItem[] = [
  {
    id: 'email',
    platform: 'Email',
    handle: 'samcyber911@gmail.com',
    url: 'mailto:samcyber911@gmail.com',
    description: 'Direct inquiries, security audits & collaboration',
    actionLabel: 'Send Mail',
    copyValue: 'samcyber911@gmail.com',
  },
  {
    id: 'telegram-user',
    platform: 'Telegram (Direct)',
    handle: '@incsuz',
    url: 'https://t.me/incsuz',
    description: 'Fastest direct chat for orders & private requests',
    actionLabel: 'Message',
    copyValue: '@incsuz',
  },
  {
    id: 'telegram-channel',
    platform: 'Telegram Channel',
    handle: '@vsf_lvl',
    url: 'https://t.me/vsf_lvl',
    description: 'Cybersecurity drops, code experiments & updates',
    actionLabel: 'Join',
    copyValue: '@vsf_lvl',
  },
  {
    id: 'instagram',
    platform: 'Instagram',
    handle: '@abdurazokov_uz',
    url: 'https://instagram.com/abdurazokov_uz',
    description: 'Mobile cinematography reels & behind-the-scenes',
    actionLabel: 'Open',
    copyValue: '@abdurazokov_uz',
  },
  {
    id: 'linkedin',
    platform: 'LinkedIn',
    handle: 'abbos-abdurazoqov-331080406',
    url: 'https://www.linkedin.com/in/abbos-abdurazoqov-331080406',
    description: 'Verified professional profile & global network',
    actionLabel: 'Profile',
  },
  {
    id: 'youtube',
    platform: 'YouTube',
    handle: '@abdurozoqov_edits',
    url: 'https://www.youtube.com/@abdurozoqov_edits',
    description: 'Dynamic video edits & AI motion showreels',
    actionLabel: 'Watch',
  },
];

export const PROJECTS = [] as const;
