/* ============================================================
   config/site.ts — ALL site content lives here.
   Edit this file to make the portfolio yours.
   ============================================================ */

export interface Social {
  label: string
  url: string
}

export interface Stat {
  value: number
  suffix: string
  label: string
}

export interface StackGroup {
  key: string
  title: string
  items: string[]
}

export interface Gauge {
  label: string
  /** 0 – 100 */
  value: number
}

/** One layer of a project's architecture diagram (drawn left → right).
 *  Node labels may use "|" to break onto two lines, e.g. 'Duplicate|detection'. */
export interface BlueprintTier {
  name: string
  nodes: string[]
}

export interface ProjectShot {
  /** path under /public — e.g. '/images/projects/crm-1.png' (~1200×750, 16:10) */
  src: string
  /** short title shown on the window and in the lightbox */
  caption?: string
  /** alt text for screen readers (defaults to "<project> — <caption>") */
  alt?: string
}

export interface Project {
  index: string
  title: string
  year: string
  role: string
  stack: string[]
  blurb: string
  /** two css colors for the abstract preview gradient (fallback) */
  gradient: [string, string]
  /** screenshots, shown as a deck + lightbox. Add as many as you like (3–6 works best).
   *  A file that isn't there yet shows a labelled placeholder window. */
  images?: ProjectShot[]
  /** legacy single screenshot — use `images` instead */
  image?: string
  link: string
  /** accent colour of the blueprint on its dark stage (defaults to gradient[0]) */
  accent?: string
  /** architecture diagram, one entry per layer — falls back to the stack list */
  tiers?: BlueprintTier[]
  /** headline numbers shown under the diagram — falls back to the stack count */
  metrics?: Stat[]
}

export interface Chapter {
  /** decorative commit hash shown in the git-log style meta line */
  hash: string
  /** big outlined numeral behind the card */
  year: string
  range: string
  /** shown as "(branch)" next to the date and in the HEAD readout */
  branch: string
  title: string
  org: string
  summary: string
  highlights: string[]
  stats: Stat[]
  tags: string[]
}

export interface ProcessStep {
  commit: string
  title: string
  summary: string
  adds: string[]
  removes: string[]
}

export const site = {
  /** --- identity --- */
  name: 'Sumit Tiwary',
  handle: 'sumittiwary',
  role: 'Full Stack Software Engineer',
  status: 'Open to opportunities',
  location: 'Jharkhand, India · GMT+5:30',
  email: 'sumittr1156@gmail.com',

  /** --- hero --- */
  heroLines: ['FULL STACK', 'ENGINEER'],
  heroKicker: 'Django · Python · Next.js · React · TypeScript',
  heroDesc:
    'Full Stack Software Engineer with 4+ years of experience building enterprise and startup web applications — from requirement analysis and solution design through implementation, deployment, and production support.',
  heroChips: ['REST APIs', 'Secure authentication', 'Performance optimization'],

  /** --- socials (fill in your profile URLs) --- */
  socials: [] as Social[],

  /** --- about --- */
  aboutLines: [
    { prompt: 'whoami', text: 'Sumit Tiwary — full stack software engineer with 4+ years shipping enterprise and startup web applications end to end.' },
    { prompt: 'cat what-i-do.txt', text: 'Enterprise CRM and healthcare HRMS products, built with cross-functional teams from discovery through production support.' },
    { prompt: 'cat stack.txt', text: 'Django, Python, Next.js, React, and TypeScript; experienced with REST APIs, PostgreSQL, authentication, RBAC, and performance tuning.' },
  ],
  aboutQuote: 'Own the feature end to end — discovery to deployment — and leave the codebase better than you found it.',

  stats: [
    { value: 4, suffix: '+', label: 'years of experience' },
    { value: 21, suffix: '+', label: 'REST API endpoints' },
    { value: 70, suffix: '%', label: 'API response time reduced' },
    { value: 300, suffix: 'ms', label: 'page load time reduced' },
  ] as Stat[],

  /** --- stack --- */
  stackGroups: [
    { key: 'languages', title: 'Languages', items: ['Python', 'TypeScript', 'JavaScript', 'SQL'] },
    { key: 'frontend', title: 'Frontend', items: ['Next.js', 'React.js', 'HTML5', 'CSS3', 'Tailwind CSS', 'Bootstrap'] },
    { key: 'backend', title: 'Backend', items: ['Django', 'Django REST Framework', 'Node.js', 'Express.js', 'Celery'] },
    { key: 'data', title: 'Databases & Security', items: ['PostgreSQL', 'MongoDB', 'JWT', 'bcrypt', 'Authentication', 'Authorization', 'RBAC'] },
    { key: 'tools', title: 'Tools & Practices', items: ['Git', 'GitHub', 'Docker (Basics)', 'Postman', 'VS Code', 'Figma', 'REST API Design', 'Agile', 'CI/CD'] },
    { key: 'ai', title: 'AI & Productivity', items: ['ChatGPT', 'Claude Code', 'Xiaomi MiMo Claw', 'Prompt Engineering', 'AI Workflow Automation'] },
  ] as StackGroup[],

  gauges: [
    { label: 'API & architecture', value: 95 },
    { label: 'Performance tuning', value: 90 },
    { label: 'End-to-end ownership', value: 97 },
  ] as Gauge[],

  /** --- projects (only real, shipped applications) --- */
  projects: [
    {
      index: '01',
      title: 'Enterprise CRM Platform',
      year: '2025–Present',
      role: 'Full Stack Developer · MADDS',
      stack: ['Django', 'Django REST Framework', 'PostgreSQL', 'Next.js', 'TypeScript', 'Tailwind CSS'],
      blurb: 'Production CRM for lead, account, contact, deal, requirement, task, and activity lifecycle management. Delivered 4 core modules, 21+ REST endpoints, duplicate detection, workflow automation, granular RBAC, and real-time IMAP email integration.',
      gradient: ['#0f766e', '#312e81'],
      images: [
        { src: '/images/projects/crm-1.png', caption: 'Dashboard' },
        { src: '/images/projects/crm-2.png', caption: 'Lead pipeline' },
        { src: '/images/projects/crm-3.png', caption: 'Account detail' },
        { src: '/images/projects/crm-4.png', caption: 'Email integration' },
      ],
      link: '#',
      accent: '#2dd4bf',
      tiers: [
        { name: 'client', nodes: ['Next.js|TypeScript'] },
        { name: 'access', nodes: ['Auth|RBAC', 'REST API|21+ endpoints'] },
        { name: 'engines', nodes: ['Duplicate|detection', 'Workflow|automation', 'IMAP|email sync'] },
        { name: 'data', nodes: ['PostgreSQL'] },
      ],
      metrics: [
        { value: 4, suffix: '', label: 'core modules' },
        { value: 21, suffix: '+', label: 'REST endpoints' },
        { value: 4, suffix: '', label: 'engineers led' },
      ],
    },
    {
      index: '02',
      title: 'Healthcare HRMS Platform',
      year: '2025–Present',
      role: 'Full Stack Developer · MADDS',
      stack: ['Django', 'Django REST Framework', 'PostgreSQL', 'Next.js', 'TypeScript'],
      blurb: 'Healthcare-focused HR management system delivered end to end, from requirements and solution design through API and frontend development, deployment, and production support. Includes secure authentication and role-based access control.',
      gradient: ['#1e3a8a', '#4c1d95'],
      images: [
        { src: '/images/projects/hrms-1.png', caption: 'Dashboard' },
        { src: '/images/projects/hrms-2.png', caption: 'Employee records' },
        { src: '/images/projects/hrms-3.png', caption: 'Roles & access' },
      ],
      link: '#',
      accent: '#a5b4fc',
      tiers: [
        { name: 'client', nodes: ['Next.js|TypeScript'] },
        { name: 'access', nodes: ['Secure|authentication', 'Role-based|access'] },
        { name: 'api', nodes: ['Django|REST API'] },
        { name: 'data', nodes: ['PostgreSQL'] },
      ],
      metrics: [
        { value: 6, suffix: '', label: 'phases, design to support' },
        { value: 2, suffix: '', label: 'security layers' },
      ],
    },
    {
      index: '03',
      title: 'Enterprise Utility Project',
      year: '2022–2025',
      role: 'Senior System Engineer · Infosys',
      stack: ['Node.js', 'Express.js', 'MongoDB', 'REST APIs', 'Multer', 'Nodemailer'],
      blurb: 'Enterprise backend services, APIs, authentication, middleware, validation, reusable service layers, integrations, document uploads, and email notification workflows.',
      gradient: ['#7c2d12', '#831843'],
      images: [
        { src: '/images/projects/util-1.png', caption: 'Overview' },
        { src: '/images/projects/util-2.png', caption: 'Document uploads' },
        { src: '/images/projects/util-3.png', caption: 'Notifications' },
      ],
      link: '#',
      accent: '#fdba74',
      tiers: [
        { name: 'consumers', nodes: ['Client|apps'] },
        { name: 'edge', nodes: ['Express|routes', 'Auth &|validation'] },
        { name: 'services', nodes: ['Service|layer', 'Uploads|Multer', 'Email|Nodemailer'] },
        { name: 'data', nodes: ['MongoDB'] },
      ],
      metrics: [
        { value: 12, suffix: '', label: 'features & modules' },
        { value: 50, suffix: '+', label: 'defects resolved' },
        { value: 70, suffix: '%', label: 'faster API responses' },
      ],
    },
  ] as Project[],

  /** --- journey (replaces the old "process" section) --- */
  journey: [
    {
      hash: 'e7a3f21',
      year: '2016',
      range: '2016 – 2020',
      branch: 'education',
      title: 'Electronics & Instrumentation',
      org: 'NIST, Odisha',
      summary: 'Electronics & Instrumentation by degree, software engineer by trade.',
      highlights: [
        'B.Tech (Honours), Electronics & Instrumentation — 2020',
        'CGPA 7.74',
        'Higher Secondary, Kisor Memorial College, Jharkhand — 2016',
      ],
      stats: [],
      tags: ['Electronics', 'Instrumentation'],
    },
    {
      hash: '3b9d4c0',
      year: '2022',
      range: '2022 – 2025',
      branch: 'infosys',
      title: 'Senior System Engineer',
      org: 'Infosys',
      summary: 'Enterprise backend work across two projects: APIs, auth, integrations — and keeping production healthy.',
      highlights: [
        'Backend services and REST APIs with Node.js, Express and MongoDB',
        'Authentication, middleware, validation and reusable service layers',
        'Document uploads and email notification workflows',
      ],
      stats: [
        { value: 12, suffix: '', label: 'features & modules' },
        { value: 50, suffix: '+', label: 'defects resolved' },
        { value: 70, suffix: '%', label: 'faster API responses' },
      ],
      tags: ['Node.js', 'Express.js', 'MongoDB', 'REST APIs', 'Multer', 'Nodemailer'],
    },
    {
      hash: '9f02a7e',
      year: '2025',
      range: '2025 – Now',
      branch: 'madds / main',
      title: 'Full Stack Developer',
      org: 'MADDS',
      summary: 'Leading four engineers on a multi-tenant CRM — Django REST on the backend, Next.js and TypeScript up front — plus a healthcare HRMS alongside it.',
      highlights: [
        'Four core CRM modules shipped to production',
        'Granular RBAC, secure authentication and duplicate detection',
        'Real-time IMAP email integration and workflow automation',
      ],
      stats: [
        { value: 4, suffix: '', label: 'core modules' },
        { value: 21, suffix: '+', label: 'REST endpoints' },
        { value: 4, suffix: '', label: 'engineers led' },
      ],
      tags: ['Django', 'DRF', 'PostgreSQL', 'Next.js', 'TypeScript', 'Tailwind CSS'],
    },
  ] as Chapter[],

  /** --- process (no longer rendered; kept for reference) --- */
  process: [
    {
      commit: 'commit 01',
      title: 'Discover',
      summary: 'Understand the requirement before touching a keyboard.',
      adds: ['requirement analysis & solution design', 'audit edge cases & constraints', 'define success metrics'],
      removes: ['guesswork'],
    },
    {
      commit: 'commit 02',
      title: 'Design',
      summary: 'Schema and API contracts first — the UI follows the data.',
      adds: ['database schema design', 'REST API contracts', 'reusable service layers'],
      removes: ['rework', 'lorem ipsum'],
    },
    {
      commit: 'commit 03',
      title: 'Build',
      summary: 'Typed, tested, documented. No surprises in production.',
      adds: ['clean modular implementation', 'validation & RBAC everywhere', 'performance profiling from day one'],
      removes: ['technical debt', 'mystery bugs'],
    },
    {
      commit: 'commit 04',
      title: 'Ship & Support',
      summary: 'Deployment is a milestone, not the finish line.',
      adds: ['deploy & monitor real usage', 'resolve production issues fast', 'iterate with stakeholder feedback'],
      removes: ['launch-day surprises'],
    },
  ] as ProcessStep[],

  /** --- footer / nav --- */
  nav: [
    { label: 'About', href: '#about' },
    { label: 'Stack', href: '#stack' },
    { label: 'Work', href: '#work' },
    { label: 'Journey', href: '#journey' },
    { label: 'Contact', href: '#contact' },
  ],

  footerNote: 'Built with Nuxt, Vue, Tailwind CSS, GSAP & Lenis.',
}