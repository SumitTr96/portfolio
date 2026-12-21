<script setup lang="ts">
import { site } from '~/config/site'

/**
 * JourneySection — "git log --graph" of Sumit's career.
 *
 * Desktop: the section pins and scrolling drives a horizontal track. A fixed
 * HEAD marker sits at 14% of the viewport; the rail fills behind it, feature
 * branches draw between commits, and each chapter fades/slides in as HEAD
 * reaches it. Mobile / reduced motion: a plain vertical timeline (pure CSS).
 */
const chapters = site.journey
const nodeCount = chapters.length + 1 // + the "next commit" panel

const root = ref<HTMLElement | null>(null)
const stage = ref<HTMLElement | null>(null)
const viewport = ref<HTMLElement | null>(null)
const track = ref<HTMLElement | null>(null)
const reached = ref(1)

const graph = reactive({
  w: 0,
  h: 120,
  railY: 50,
  nodes: [] as number[],
  arcs: [] as string[],
})

const activeIdx = computed(() => Math.min(Math.max(reached.value - 1, 0), nodeCount - 1))
const headBranch = computed(() => chapters[activeIdx.value]?.branch ?? 'your-team')
const counter = computed(
  () => `${String(activeIdx.value + 1).padStart(2, '0')} / ${String(nodeCount).padStart(2, '0')}`,
)

let railFillEl: SVGPathElement | null = null
let arcFillEls: SVGPathElement[] = []
let panelEls: HTMLElement[] = []
let mm: { revert: () => void } | null = null

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))

async function buildGraph() {
  const t = track.value
  if (!t) return
  panelEls = Array.from(t.querySelectorAll<HTMLElement>('.chapter'))
  graph.w = t.scrollWidth
  graph.nodes = panelEls.map((p) => p.offsetLeft + 28)
  graph.arcs = graph.nodes.slice(1).map((x, i) => {
    const x0 = graph.nodes[i]
    const span = x - x0
    const peak = i % 2 === 0 ? 8 : graph.h - 22
    return `M ${x0} ${graph.railY} C ${x0 + span * 0.18} ${peak}, ${x - span * 0.18} ${peak}, ${x} ${graph.railY}`
  })
  await nextTick()
  railFillEl = root.value?.querySelector<SVGPathElement>('.graph__rail-fill') ?? null
  arcFillEls = Array.from(root.value?.querySelectorAll<SVGPathElement>('.graph__arc-fill') ?? [])
}

/** x = pixels the track has travelled, vw = visible width */
function update(x: number, vw: number, dist: number) {
  const headX = x + vw * 0.14
  const w = graph.w || 1

  root.value?.style.setProperty('--p', (dist ? clamp(x / dist) : 0).toFixed(4))
  railFillEl?.style.setProperty('stroke-dashoffset', String(1 - clamp(headX / w)))

  arcFillEls.forEach((el, i) => {
    const a = graph.nodes[i]
    const b = graph.nodes[i + 1]
    el.style.setProperty('stroke-dashoffset', String(1 - clamp((headX - a) / (b - a))))
  })

  let count = 0
  panelEls.forEach((panel, i) => {
    const node = graph.nodes[i]
    if (node <= headX + 1) count++
    const k = clamp((headX - node + vw * 0.2) / (vw * 0.2))
    panel.style.setProperty('--k', k.toFixed(3))
  })
  if (count !== reached.value) reached.value = Math.max(count, 1)
}

onMounted(async () => {
  await buildGraph()

  const [{ gsap }, { ScrollTrigger }] = await Promise.all([
    import('gsap'),
    import('gsap/ScrollTrigger'),
  ])
  gsap.registerPlugin(ScrollTrigger)

  mm = gsap.matchMedia()
  ;(mm as any).add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
    const t = track.value
    const vp = viewport.value
    const st = stage.value
    const rt = root.value
    if (!t || !vp || !st || !rt) return

    const dist = () => Math.max(0, t.scrollWidth - vp.clientWidth)
    const tick = () => {
      const x = Number(gsap.getProperty(t, 'x')) || 0
      update(-x, vp.clientWidth, dist())
    }

    gsap.to(t, {
      x: () => -dist(),
      ease: 'none',
      onUpdate: tick,
      scrollTrigger: {
        trigger: rt,
        start: 'top top',
        end: () => `+=${Math.round(dist() * 1.15)}`,
        pin: st,
        scrub: 0.6,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onRefresh: async () => {
          await buildGraph()
          tick()
        },
      },
    })
    tick()
  })
})

onBeforeUnmount(() => mm?.revert())

function goContact() {
  const lenis = (useNuxtApp() as any).$lenis
  if (lenis) lenis.scrollTo('#contact', { duration: 1.6 })
  else document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth' })
}
</script>

<template>
  <section id="journey" ref="root" class="journey">
    <div ref="stage" class="journey__stage">
      <div class="shell journey__head">
        <div>
          <p class="eyebrow">
            <ScrambleText text="04 — journey" :duration="650" />
          </p>
          <h2 class="journey__title font-display">
            <ScrambleText text="The story so far" :duration="1000" :delay="120" />
          </h2>
          <p class="journey__sub">$ git log --graph --oneline --career</p>
        </div>

        <div class="hud" aria-hidden="true">
          <span>HEAD → <b>{{ headBranch }}</b></span>
          <span class="hud__bar" />
          <span>{{ counter }}</span>
        </div>
      </div>

      <div ref="viewport" class="journey__viewport">
        <div class="journey__head-marker" aria-hidden="true">
          <span class="journey__head-label">HEAD</span>
          <span class="journey__head-dot" />
        </div>

        <div ref="track" class="journey__track">
          <svg
            v-if="graph.w"
            class="graph"
            :width="graph.w"
            :height="graph.h"
            :viewBox="`0 0 ${graph.w} ${graph.h}`"
            aria-hidden="true"
          >
            <path class="graph__rail" :d="`M 0 ${graph.railY} H ${graph.w}`" />
            <path class="graph__rail-fill" pathLength="1" :d="`M 0 ${graph.railY} H ${graph.w}`" />
            <template v-for="(d, i) in graph.arcs" :key="`arc-${i}`">
              <path class="graph__arc" :d="d" />
              <path class="graph__arc-fill" pathLength="1" :d="d" />
            </template>
            <g
              v-for="(x, i) in graph.nodes"
              :key="`node-${i}`"
              class="graph__node"
              :class="{ 'is-reached': reached > i }"
              :transform="`translate(${x} ${graph.railY})`"
            >
              <circle class="graph__ring" r="11" />
              <circle class="graph__dot" r="5" />
            </g>
          </svg>

          <article v-for="c in chapters" :key="c.hash" class="chapter">
            <span class="chapter__year" aria-hidden="true">{{ c.year }}</span>
            <div class="chapter__body">
              <p class="chapter__meta">
                <span class="chapter__hash">{{ c.hash }}</span>
                <span>{{ c.range }}</span>
                <span class="chapter__ref">({{ c.branch }})</span>
              </p>
              <h3 class="chapter__title font-display">
                <ScrambleText :text="c.title" :duration="800" />
              </h3>
              <p class="chapter__org">{{ c.org }}</p>
              <p class="chapter__summary">{{ c.summary }}</p>
              <ul class="chapter__diff">
                <li v-for="h in c.highlights" :key="h">
                  <span class="chapter__plus">+</span>{{ h }}
                </li>
              </ul>
              <div v-if="c.stats.length" class="chapter__stats">
                <div v-for="s in c.stats" :key="s.label" class="chapter__stat">
                  <span class="chapter__stat-value font-display">
                    <CountUp :value="s.value" :suffix="s.suffix" />
                  </span>
                  <span class="chapter__stat-label">{{ s.label }}</span>
                </div>
              </div>
              <ul class="chapter__tags">
                <li v-for="t in c.tags" :key="t" class="chip">{{ t }}</li>
              </ul>
            </div>
          </article>

          <article class="chapter chapter--next">
            <span class="chapter__year" aria-hidden="true">NEXT</span>
            <div class="chapter__body">
              <p class="chapter__meta">
                <span class="chapter__hash">HEAD</span>
                <span>now</span>
                <span class="chapter__ref">(your-team)</span>
              </p>
              <h3 class="chapter__title font-display">
                Next commit: <em>your team?</em>
              </h3>
              <p class="chapter__summary">
                {{ site.status }}. Tell me what you’re building and I’ll tell you how I’d ship it.
              </p>
              <div class="chapter__term" aria-hidden="true">
                <p><span>$</span> git checkout -b your-team</p>
                <p class="is-out">Switched to a new branch 'your-team'</p>
                <p><span>$</span> git commit -m "let's build something good"<i /></p>
              </div>
              <a class="chapter__cta" href="#contact" data-cursor="hover" @click.prevent="goContact">
                Say hello <span aria-hidden="true">↗</span>
              </a>
            </div>
          </article>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* ---------- base / vertical layout (mobile + reduced motion) ---------- */
.journey {
  position: relative;
}
.journey__stage {
  padding-block: var(--section-pad) clamp(60px, 10vh, 110px);
}
.journey__head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  flex-wrap: wrap;
  margin-bottom: clamp(28px, 5vh, 56px);
}
.journey__title {
  font-size: clamp(2.1rem, 4.6vw, 4rem);
  line-height: 1;
  margin-top: 14px;
  color: var(--color-accent-2);
}
.journey__sub {
  margin-top: 12px;
  font-family: var(--font-mono);
  font-size: 0.74rem;
  letter-spacing: 0.06em;
  color: var(--syn-comment);
}
.hud,
.graph,
.journey__head-marker {
  display: none;
}

.journey__viewport {
  padding-inline: var(--grid-margin);
}
.journey__track {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 28px;
  padding-left: 34px;
}
.journey__track::before {
  content: '';
  position: absolute;
  left: 11px;
  top: 0;
  bottom: 0;
  width: 1px;
  background: var(--color-line);
}

.chapter {
  position: relative;
  --k: 1;
}
.chapter::before {
  content: '';
  position: absolute;
  left: -29px;
  top: 30px;
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: var(--color-accent-2);
  box-shadow: 0 0 0 4px rgba(175, 0, 219, 0.15);
}

.chapter__year {
  position: absolute;
  right: 4px;
  top: -0.2em;
  z-index: 0;
  font-family: var(--font-display);
  font-size: clamp(5rem, 22vw, 9rem);
  line-height: 0.8;
  color: transparent;
  -webkit-text-stroke: 1px rgba(15, 118, 110, 0.26);
  pointer-events: none;
}
.chapter__body {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: clamp(22px, 3vw, 38px);
  border: 1px solid var(--color-line);
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.66);
}

.chapter__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4em 1.1em;
  font-family: var(--font-mono);
  font-size: 0.7rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #5c626b;
}
.chapter__hash {
  color: var(--syn-function);
}
.chapter__ref {
  color: var(--syn-comment);
}
.chapter__title {
  font-size: clamp(1.9rem, 3.4vw, 3.2rem);
  line-height: 1.02;
  letter-spacing: -0.01em;
  color: var(--color-ink);
}
.chapter__title em {
  color: #0f766e;
}
.chapter__org {
  font-family: var(--font-display);
  font-style: italic;
  font-size: clamp(1.25rem, 2vw, 1.7rem);
  color: #0f766e;
  margin-top: -6px;
}
.chapter__summary {
  max-width: 52ch;
  color: #5c626b;
  font-size: 0.98rem;
}
.chapter__diff {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-family: var(--font-mono);
  font-size: 0.78rem;
  line-height: 1.5;
  color: var(--color-ink);
}
.chapter__plus {
  display: inline-block;
  width: 1.4em;
  color: var(--color-add);
  font-weight: 700;
}
.chapter__stats {
  display: flex;
  flex-wrap: wrap;
  gap: 10px clamp(18px, 3vw, 34px);
  padding-top: 4px;
}
.chapter__stat {
  display: flex;
  flex-direction: column;
}
.chapter__stat-value {
  font-size: clamp(2rem, 3.2vw, 2.8rem);
  line-height: 1;
  color: var(--color-add);
}
.chapter__stat-label {
  margin-top: 4px;
  font-family: var(--font-mono);
  font-size: 0.62rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #5c626b;
}
.chapter__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

/* "next commit" panel */
.chapter__term {
  padding: 14px 18px;
  border-radius: 12px;
  background: #16181d;
  color: #d7dae0;
  font-family: var(--font-mono);
  font-size: 0.78rem;
  line-height: 1.7;
}
.chapter__term span {
  color: #5eead4;
  margin-right: 0.6em;
}
.chapter__term .is-out {
  color: #8b93a1;
}
.chapter__term i {
  display: inline-block;
  width: 0.55em;
  height: 1em;
  margin-left: 4px;
  vertical-align: -0.15em;
  background: #5eead4;
}
.chapter__cta {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 0.7em;
  padding: 0.95em 1.7em;
  border-radius: 999px;
  background: var(--color-ink);
  color: #fff;
  font-family: var(--font-mono);
  font-size: 0.74rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  transition:
    background 0.3s,
    transform 0.3s var(--ease-out);
}
.chapter__cta:hover {
  background: var(--color-accent-2);
  transform: translateY(-2px);
}

/* ---------- horizontal pinned layout (desktop, motion allowed) ---------- */
@media (min-width: 900px) and (prefers-reduced-motion: no-preference) {
  .journey__stage {
    height: 100svh;
    padding-block: clamp(78px, 11vh, 108px) 0;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  .journey__head {
    flex: none;
    margin-bottom: 0;
  }
  .journey__title {
    font-size: clamp(1.9rem, 3.2vw, 2.9rem);
    margin-top: 10px;
  }
  .journey__sub {
    margin-top: 8px;
  }

  .hud {
    display: flex;
    align-items: center;
    gap: 18px;
    font-family: var(--font-mono);
    font-size: 0.72rem;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: #5c626b;
  }
  .hud b {
    color: var(--color-accent-2);
    font-weight: 500;
  }
  .hud__bar {
    position: relative;
    width: 140px;
    height: 2px;
    overflow: hidden;
    background: var(--color-line);
  }
  .hud__bar::after {
    content: '';
    position: absolute;
    inset: 0;
    background: var(--color-accent-2);
    transform-origin: left;
    transform: scaleX(var(--p, 0));
  }

  .journey__viewport {
    position: relative;
    flex: 1;
    min-height: 0;
    overflow: hidden;
    padding-inline: 0;
  }
  .journey__track {
    flex-direction: row;
    gap: clamp(40px, 6vw, 96px);
    width: max-content;
    height: 100%;
    padding-left: calc(14% - 28px);
    padding-right: 34vw;
    padding-top: 120px;
    will-change: transform;
  }
  .journey__track::before,
  .chapter::before {
    display: none;
  }

  .graph {
    display: block;
    position: absolute;
    top: 0;
    left: 0;
    overflow: visible;
  }
  .journey__head-marker {
    display: block;
    position: absolute;
    left: 14%;
    top: 50px;
    z-index: 5;
    pointer-events: none;
  }
  .journey__head-dot {
    position: absolute;
    left: -7px;
    top: -7px;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: var(--color-accent-2);
    box-shadow: 0 0 0 5px rgba(175, 0, 219, 0.16);
  }
  .journey__head-dot::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: 50%;
    border: 1px solid var(--color-accent-2);
    animation: head-ping 2.4s ease-out infinite;
  }
  .journey__head-label {
    position: absolute;
    left: 0;
    top: -34px;
    transform: translateX(-50%);
    padding: 2px 8px;
    border-radius: 999px;
    background: var(--color-accent-2);
    color: #fff;
    font-family: var(--font-mono);
    font-size: 0.6rem;
    letter-spacing: 0.16em;
  }

  .chapter {
    flex: none;
    width: clamp(540px, 60vw, 860px);
    display: flex;
    align-items: center;
    padding-bottom: 28px;
    --k: 0;
  }
  .chapter:first-of-type {
    --k: 1;
  }
  .chapter__year {
    right: -1%;
    top: -0.28em;
    font-size: clamp(6rem, 13vw, 12rem);
    transform: translateX(calc((1 - var(--k)) * 140px));
    opacity: var(--k);
  }
  .chapter__body {
    width: 100%;
    gap: clamp(8px, 1.6vh, 14px);
    padding: clamp(18px, 2.6vh, 34px) clamp(22px, 2.6vw, 38px);
    opacity: clamp(0, calc(var(--k) * 2.2), 1);
    transform: translateY(calc((1 - var(--k)) * 36px));
  }
  .chapter__body > * {
    opacity: clamp(0, calc(var(--k) * 2 - var(--i, 0) * 0.16), 1);
    transform: translateX(calc((1 - var(--k)) * 28px));
  }
  .chapter__body > :nth-child(2) { --i: 1; }
  .chapter__body > :nth-child(3) { --i: 2; }
  .chapter__body > :nth-child(4) { --i: 3; }
  .chapter__body > :nth-child(5) { --i: 4; }
  .chapter__body > :nth-child(6) { --i: 5; }
  .chapter__body > :nth-child(7) { --i: 6; }
}

@keyframes head-ping {
  0% { transform: scale(1); opacity: 0.8; }
  100% { transform: scale(3.2); opacity: 0; }
}
</style>

<style>
/* svg strokes live in a v-if'd subtree; keep them global-safe */
.graph__rail,
.graph__rail-fill,
.graph__arc,
.graph__arc-fill {
  fill: none;
}
.graph__rail {
  stroke: var(--color-line);
  stroke-width: 2;
}
.graph__rail-fill {
  stroke: var(--color-accent-2);
  stroke-width: 2;
  stroke-linecap: round;
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
}
.graph__arc {
  stroke: var(--color-line);
  stroke-width: 1.5;
  stroke-dasharray: 3 5;
}
.graph__arc-fill {
  stroke: #0f766e;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
}
.graph__ring {
  fill: #f4f4f1;
  stroke: var(--color-line);
  stroke-width: 2;
  transition: stroke 0.35s;
}
.graph__dot {
  fill: var(--color-line);
  transition: fill 0.35s;
}
.graph__node.is-reached .graph__ring {
  stroke: var(--color-accent-2);
}
.graph__node.is-reached .graph__dot {
  fill: var(--color-accent-2);
}
@media (prefers-reduced-motion: reduce) {
  .journey__head-dot::after {
    animation: none;
  }
}
</style>
