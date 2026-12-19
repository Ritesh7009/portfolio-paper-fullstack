export interface Project {
  num: string;
  title: string;
  kind: string;
  desc: string;
  tech: string[];
  live?: string;
  github?: string;
}

export interface SkillDrawer {
  title: string;
  accent: 'red' | 'blue' | 'yellow' | 'ink';
  skills: string[];
}

export interface Achievement {
  num: string;
  title: string;
  note: string;
}

export const PROFILE = {
  name: 'Ritesh Choubey',
  role: 'Java Full-Stack Developer',
  email: '7009allthings@gmail.com',
  phone: '+91 9464835265',
  linkedin: 'https://www.linkedin.com/in/riteshkumarchoubey/',
  github: 'https://github.com/Ritesh7009',
  base: 'Bhopal, Madhya Pradesh, India',
} as const;

export const PROJECTS: Project[] = [
  {
    num: '01',
    title: 'NetaWatch',
    kind: 'Civic-Tech Politician Tracker · Live',
    desc: "Full-stack platform tracking India's 543 Lok Sabha MPs across financial disclosures, criminal and judicial declarations, parliamentary attendance, dynasty mapping, and constituency GIS data.",
    tech: ['React 18', 'TypeScript', 'Vite', 'Tailwind', 'Spring Boot · Java 17', 'PostgreSQL', 'Maven', 'JWT'],
    live: 'https://netawatch.ai.studio',
    github: 'https://github.com/Ritesh7009/netawatch',
  },
  {
    num: '02',
    title: 'KisanSarthi',
    kind: 'Farmer-Centric Procurement · SIH 2026',
    desc: "A procurement system designed to reduce farmers' waiting time through center comparison, live queues, AI slot allocation, and digital tokens with live updates.",
    tech: ['Java 17', 'Spring Boot', 'WebSocket', 'Spring Security', 'PostgreSQL', 'Redis', 'React'],
    live: 'https://kisansarthi.ai.studio',
    github: 'https://github.com/Ritesh7009/KisanSarthi',
  },
  {
    num: '03',
    title: 'NICSYS Tea',
    kind: 'E-Commerce · Client Project',
    desc: 'Custom e-commerce site with order placement and Razorpay payment integration for a tea brand, built while working directly with the owner on brand identity and packaging.',
    tech: ['E-commerce', 'Order placement', 'Razorpay'],
    live: 'https://nicsys.ai.studio',
  },
  {
    num: '04',
    title: 'ShopAura',
    kind: 'Digital Commerce Concept',
    desc: 'A commerce experience built with Webflow and Figma.',
    tech: ['Webflow', 'Figma'],
  },
];

export const SKILL_DRAWERS: SkillDrawer[] = [
  { title: 'Interface', accent: 'red', skills: ['React', 'Vite', 'Tailwind CSS', 'JavaScript', 'TypeScript'] },
  { title: 'Application', accent: 'blue', skills: ['Java', 'Spring Boot', 'REST APIs', 'Maven', 'WebSocket'] },
  { title: 'Data', accent: 'yellow', skills: ['PostgreSQL', 'Redis', 'SQL', 'DBeaver'] },
  { title: 'Systems', accent: 'ink', skills: ['Git', 'IntelliJ IDEA', 'Ubuntu / Linux', 'OOP', 'DBMS', 'DSA'] },
];

export const ACHIEVEMENTS: Achievement[] = [
  { num: '01', title: 'Algoverse 2024 finalist', note: 'Microsoft Office, Noida.' },
  { num: '02', title: 'Smart India Hackathon 2026', note: 'Participant · Problem statement SIH26032.' },
  { num: '03', title: 'Daily Java DSA practice', note: "Striver's A2Z sheet, LeetCode, and binary-search-on-answer problems." },
  { num: '04', title: 'Preparing for GATE', note: 'Computer Science and Information Technology.' },
];
