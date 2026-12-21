# coder-portfolio

A performance-minded, animation-heavy portfolio for a developer.
**Original design & code** — dark "code editor" aesthetic, scroll-driven
sections, text scramble reveals, WebGL background with a pointer trail.

## Stack

| Layer      | Tech                                                     |
| ---------- | -------------------------------------------------------- |
| Framework  | Nuxt 3 (Vue 3, SSR/SSG)                                  |
| Styling    | Tailwind CSS v4 + CSS design tokens                      |
| Smooth scroll | Lenis                                                |
| Animation  | GSAP + ScrollTrigger (scrub-linked effects)              |
| Background | Three.js — one fullscreen shader quad (noise field, dot grid, mouse glow + trail) |
| Fonts      | Instrument Serif · Space Grotesk · Sometype Mono (all OFL/free) |
| Content    | Single source of truth: `config/site.ts`                 |

## File tree

```
coder-portfolio/
├── README.md
├── package.json
├── nuxt.config.ts
├── tsconfig.json
├── app.vue
├── public/
│   └── favicon.svg
├── config/
│   └── site.ts              ← ALL your content (name, projects, copy…)
├── assets/
│   └── css/
│       └── main.css         ← design tokens + shared components
├── plugins/
│   ├── lenis.client.ts      ← Lenis ↔ GSAP/ScrollTrigger sync
│   └── reveal.ts            ← v-reveal scroll-into-view directive
└── components/
    ├── WebglBackground.vue  ← shader background + mouse trail
    ├── AppLoader.vue        ← boot screen (counter, binary, wipe)
    ├── AppCursor.vue        ← custom cursor (dot + ring + labels)
    ├── ScrollProgress.vue   ← fixed scroll progress rail
    ├── AppNav.vue           ← fixed nav + mobile overlay
    ├── AppFooter.vue        ← marquee, credits, back-to-top
    ├── ScrambleText.vue     ← text scramble on view / on load
    ├── MarqueeText.vue      ← seamless CSS marquee
    ├── CountUp.vue          ← count-in numbers
    ├── HeroSection.vue      ← 00 hero
    ├── AboutSection.vue     ← 01 readme terminal + stat tiles
    ├── StackSection.vue     ← 02 marquees + manifest + gauges
    ├── ProjectsSection.vue  ← 03 indexed work list
    ├── ProcessSection.vue   ← 04 git-log timeline (scrubbed rail)
    └── ContactSection.vue   ← 05 terminal CTA + copy email
```

## Setup — from start to end

Prerequisites: **Node.js ≥ 20** and npm (or pnpm/yarn).

```bash
# 1. get the files (copy the coder-portfolio folder anywhere)
cd coder-portfolio

# 2. install dependencies
npm install

# 3. start the dev server
npm run dev
# → http://localhost:3000

# 4. production build (SSR/Node output)
npm run build
npm run preview          # verify the build locally

# 5. fully static export (drop on any static host)
npm run generate
# → .output/public  (Netlify / Cloudflare Pages / GitHub Pages / S3…)

# 6. deploy examples
# Netlify:      build cmd "npm run generate", publish dir ".output/public"
# Vercel:       zero config (detects Nuxt) or build "npm run build"
# Cloudflare:   build "npm run generate", output ".output/public"
```

## Make it yours (5-minute edit)

1. **Content** → `config/site.ts`
   name, handle, role, email, socials, stats, stack, projects, process,
   nav — everything. The persona in there ("Jordan Lee") is placeholder.
2. **Colors / type scale** → `assets/css/main.css` (`@theme` block):
   `--color-accent`, `--color-void`, `--text-hero`, fonts…
3. **Fonts** → `nuxt.config.ts` (Google Fonts link). Swap families there
   and in `@theme` `--font-*` tokens.
4. **Background intensity** → `components/WebglBackground.vue`
   (shader constants: `lines`, `dots`, `glow`, `trail` weights).
5. **Project preview cards** → `gradient` field per project in `config/site.ts`.

## Performance notes (by design)

- One WebGL canvas at max DPR 1.5, `low-power` GPU preference, paused
  when the tab is hidden; `three` is dynamically imported.
- Scroll reveals are CSS transitions driven by `IntersectionObserver`
  (the `v-reveal` directive) — no scroll listeners per element.
- Scramble effects run **once** per element, pure rAF, then idle.
- Marquees are pure CSS; counters run one rAF burst then stop.
- `prefers-reduced-motion: reduce` disables every animation and shows
  final states immediately.

## Accessibility

- Scramble text keeps the final string as `aria-label` (screen readers
  hear the real text, not the scramble).
- Custom cursor only activates on fine pointers; touch keeps native UX.
- All interactive elements are real `<a>` / `<button>` elements.
