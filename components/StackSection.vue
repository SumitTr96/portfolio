<script setup lang="ts">
import { site } from '~/config/site'

/**
 * StackSection — "Periodic table of tools".
 *
 * Every tool is an element: atomic number, symbol, name, and a colour per
 * discipline (row). The table is a living chart:
 *   • cells crystallise in on a diagonal wave, then a light scan sweeps the columns
 *   • the cursor "warms" nearby cells (proximity lift) and tilts the one under it
 *   • hovering an element draws bonds to every tool it ships with in a real project
 *   • click an element to pin its bonds (Esc resets)
 *   • row labels filter by discipline
 *
 * Everything is driven by `site.stackGroups` and `site.projects` — no new copy to maintain.
 */
type Focus = { kind: 'el'; name: string }

/** AI & Productivity leads the table; the other disciplines keep their order */
const groups = [
  ...site.stackGroups.filter((g) => g.key === 'ai'),
  ...site.stackGroups.filter((g) => g.key !== 'ai'),
]

const TONES = ['#0451a5', '#af00db', '#098658', '#a31515', '#795e26', '#267f99']
const toneOf = (i: number) => TONES[i % TONES.length]!

/** short symbol for the element; falls back to initials */
const GLYPH: Record<string, string> = {
  Python: 'Py',
  TypeScript: 'TS',
  JavaScript: 'JS',
  SQL: 'SQL',
  'Next.js': 'N',
  'React.js': 'Re',
  HTML5: 'H5',
  CSS3: 'C3',
  'Tailwind CSS': 'Tw',
  Bootstrap: 'Bs',
  Django: 'Dj',
  'Django REST Framework': 'DRF',
  'Node.js': 'No',
  'Express.js': 'Ex',
  Celery: 'Ce',
  PostgreSQL: 'Pg',
  MongoDB: 'Mg',
  JWT: 'JWT',
  bcrypt: 'bc',
  Authentication: 'Au',
  Authorization: 'Az',
  RBAC: 'RB',
  Git: 'Git',
  GitHub: 'GH',
  'Docker (Basics)': 'Dk',
  Postman: 'Pm',
  'VS Code': 'VS',
  Figma: 'Fg',
  'REST API Design': 'API',
  Agile: 'Ag',
  'CI/CD': 'CI',
  ChatGPT: 'GPT',
  'Claude Code': 'CC',
  'Xiaomi MiMo Claw': 'Mi',
  'Prompt Engineering': 'PE',
  'AI Workflow Automation': 'AI',
}
const glyphOf = (name: string) =>
  GLYPH[name] ??
  name
    .split(/[\s.]+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 3)
    .toUpperCase()

const pad = (v: number) => String(v).padStart(2, '0')

/* ---------------- data model ---------------- */
interface El {
  name: string
  sym: string
  num: number
  g: number
  c: number
  tone: string
  cat: string
}

const els: El[] = []
groups.forEach((g, gi) =>
  g.items.forEach((name, c) =>
    els.push({ name, sym: glyphOf(name), num: els.length + 1, g: gi, c, tone: toneOf(gi), cat: g.title }),
  ),
)
const byName = new Map(els.map((e) => [e.name, e]))
const rows = groups.map((_, gi) => els.filter((e) => e.g === gi))
const COLS = Math.max(...groups.map((g) => g.items.length))
const vacant = (gi: number) => Math.max(0, COLS - groups[gi]!.items.length)
const total = els.length

/** projects the tools ship together in — elements in the same stack share a bond */
const stacks = site.projects
  .map((p) => p.stack.filter((s) => byName.has(s)))
  .filter((names) => names.length > 1)

function bondedOf(name: string): string[] {
  const out: string[] = []
  for (const names of stacks) {
    if (!names.includes(name)) continue
    for (const n of names) if (n !== name && !out.includes(n)) out.push(n)
  }
  return out
}

/* ---------------- state ---------------- */
const cat = ref<number | null>(null)
const pinned = ref<Focus | null>(null)
const hover = ref<Focus | null>(null)
const inView = ref(false)
const live = ref(false)
const ready = ref(false)
const reduce = ref(false)

const focus = computed<Focus | null>(() => hover.value ?? pinned.value)
const focusKey = computed(() => (focus.value ? `e:${focus.value.name}` : 'none'))

const focusNames = computed<string[]>(() => (focus.value ? [focus.value.name, ...bondedOf(focus.value.name)] : []))
const focusSet = computed(() => new Set(focusNames.value))

const bonds = computed<[string, string][]>(() => {
  const f = focus.value
  return f ? bondedOf(f.name).map((b) => [f.name, b] as [string, string]) : []
})

function cellState(e: El): '' | 'on' | 'dim' {
  if (focus.value) return focusSet.value.has(e.name) ? 'on' : 'dim'
  if (cat.value !== null) return e.g === cat.value ? 'on' : 'dim'
  return ''
}
const isRoot = (e: El) => focus.value?.name === e.name

const caption = computed(() => {
  const f = focus.value
  if (f) {
    const n = bondedOf(f.name).length
    return `${f.name.toLowerCase()} · ${n ? `bonds with ${n} tools` : 'foundation tool'}`
  }
  if (cat.value !== null) return `filter · ${groups[cat.value]!.title.toLowerCase()}`
  return `${total} elements · ${groups.length} groups`
})
const canReset = computed(() => cat.value !== null || pinned.value !== null)

/* ---------------- interactions ---------------- */
const sameFocus = (a: Focus | null, b: Focus) => a?.name === b.name
const setHover = (f: Focus) => (hover.value = f)
function clearHover(f: Focus) {
  if (sameFocus(hover.value, f)) hover.value = null
}
function pin(f: Focus) {
  pinned.value = sameFocus(pinned.value, f) ? null : f
}
function toggleCat(gi: number) {
  cat.value = cat.value === gi ? null : gi
  pinned.value = null
}
function resetAll() {
  cat.value = null
  pinned.value = null
  hover.value = null
}
function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') resetAll()
}

/* ---------------- geometry (for bonds + proximity) ---------------- */
const tableEl = ref<HTMLElement | null>(null)
const root = ref<HTMLElement | null>(null)
const cellEls = new Map<string, HTMLElement>()
const centers = new Map<string, { x: number; y: number }>()
const size = reactive({ w: 0, h: 0 })
const tick = ref(0)

function setCell(name: string, el: unknown) {
  if (el instanceof HTMLElement) cellEls.set(name, el)
  else cellEls.delete(name)
}

function measure() {
  const t = tableEl.value
  if (!t) return
  const tr = t.getBoundingClientRect()
  centers.clear()
  cellEls.forEach((el, name) => {
    const r = (el.parentElement ?? el).getBoundingClientRect() // wrapper isn't transformed
    centers.set(name, { x: r.left - tr.left + r.width / 2, y: r.top - tr.top + r.height / 2 })
  })
  size.w = Math.round(tr.width)
  size.h = Math.round(tr.height)
  tick.value++
}
watch(focusKey, () => measure(), { flush: 'pre' })

const bondPaths = computed(() => {
  void tick.value
  const out: { d: string; tone: string }[] = []
  bonds.value.forEach(([a, b], i) => {
    const A = centers.get(a)
    const B = centers.get(b)
    if (!A || !B) return
    const dx = B.x - A.x
    const dy = B.y - A.y
    const len = Math.hypot(dx, dy) || 1
    const k = (i % 2 ? -1 : 1) * Math.min(80, len * 0.24)
    const cx = (A.x + B.x) / 2 - (dy / len) * k
    const cy = (A.y + B.y) / 2 + (dx / len) * k
    out.push({
      d: `M${A.x.toFixed(1)} ${A.y.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${B.x.toFixed(1)} ${B.y.toFixed(1)}`,
      tone: byName.get(a)!.tone,
    })
  })
  return out
})

/** cursor proximity — cells near the pointer rise and swell (mouse only) */
let raf = 0
let mx = 0
let my = 0
function applyProx() {
  raf = 0
  const t = tableEl.value
  if (!t) return
  const r = t.getBoundingClientRect()
  const x = mx - r.left
  const y = my - r.top
  centers.forEach((c, name) => {
    const d = Math.hypot(c.x - x, c.y - y)
    const p = Math.max(0, 1 - d / 160)
    cellEls.get(name)?.style.setProperty('--p', (p * p).toFixed(3))
  })
}
function onMove(e: PointerEvent) {
  if (reduce.value || e.pointerType !== 'mouse') return
  mx = e.clientX
  my = e.clientY
  if (!raf) raf = requestAnimationFrame(applyProx)
}
function clearProx() {
  cancelAnimationFrame(raf)
  raf = 0
  cellEls.forEach((el) => el.style.setProperty('--p', '0'))
}

/** tilt + glare on the cell under the pointer */
function onCell(e: PointerEvent) {
  if (reduce.value || e.pointerType !== 'mouse') return
  const el = e.currentTarget as HTMLElement
  const r = (el.parentElement ?? el).getBoundingClientRect()
  const px = (e.clientX - r.left) / r.width
  const py = (e.clientY - r.top) / r.height
  el.style.setProperty('--ry', `${((px - 0.5) * 14).toFixed(2)}deg`)
  el.style.setProperty('--rx', `${((0.5 - py) * 12).toFixed(2)}deg`)
  el.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`)
  el.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`)
}
function onCellLeave(e: PointerEvent, name: string) {
  const el = e.currentTarget as HTMLElement
  el.style.setProperty('--rx', '0deg')
  el.style.setProperty('--ry', '0deg')
  clearHover({ kind: 'el', name })
}

/* ---------------- lifecycle ---------------- */
let io: IntersectionObserver | null = null
let ro: ResizeObserver | null = null
let readyTimer = 0

onMounted(() => {
  reduce.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        inView.value = e.isIntersecting
        if (e.isIntersecting && !live.value) {
          live.value = true
          // wait for the crystallise wave to land before bonds start measuring
          readyTimer = window.setTimeout(
            () => {
              ready.value = true
              measure()
            },
            reduce.value ? 0 : 2300,
          )
        }
      }
    },
    { threshold: 0.18 },
  )
  if (root.value) io.observe(root.value)

  ro = new ResizeObserver(() => measure())
  if (tableEl.value) ro.observe(tableEl.value)
  nextTick(measure)
})

onBeforeUnmount(() => {
  io?.disconnect()
  ro?.disconnect()
  cancelAnimationFrame(raf)
  clearTimeout(readyTimer)
})
</script>

<template>
  <section id="stack" ref="root" class="section stack">
    <div class="shell">
      <header class="stack__head">
        <p class="eyebrow"><ScrambleText text="02 — stack" :duration="650" /></p>
        <h2 class="font-display text-h2" v-reveal>
          <ScrambleText text="Tools of the trade" :duration="1000" :delay="120" />
        </h2>
        <p class="stack__intro" v-reveal>
          {{ total }} tools charted like a periodic table. Hover an element to see what it bonds with.
        </p>
      </header>

      <div class="stage" @keydown="onKey">
        <!-- status line -->
        <div class="bar">
          <p class="bar__cap font-mono">
            <i class="bar__dot" :class="{ 'is-auto': !!focus }" aria-hidden="true" />
            <span :key="caption" class="bar__text">{{ caption }}</span>
          </p>
          <button v-if="canReset" type="button" class="bar__reset font-mono" data-cursor="hover" @click="resetAll">
            reset <kbd>esc</kbd>
          </button>
          <p v-else class="bar__hint font-mono">hover · click to pin</p>
        </div>

        <!-- ===== the table ===== -->
        <div
          ref="tableEl"
          class="pt"
          :class="{ 'is-live': live, 'is-paused': !inView, 'has-focus': !!focus }"
          :style="{ '--cols': COLS }"
          @pointermove="onMove"
          @pointerleave="clearProx"
        >
          <div class="ruler" aria-hidden="true">
            <span class="ruler__lead font-mono">discipline</span>
            <span class="ruler__ticks font-mono">
              <i v-for="c in COLS" :key="c">{{ pad(c) }}</i>
            </span>
          </div>

          <ol class="rows">
            <li
              v-for="(g, gi) in groups"
              :key="g.key"
              class="row"
              :class="{ 'is-cat': cat === gi, 'is-off': cat !== null && cat !== gi }"
              :style="{ '--tone': toneOf(gi) }"
            >
              <button
                type="button"
                class="label"
                :aria-pressed="cat === gi"
                :aria-label="`Filter ${g.title}, ${g.items.length} tools`"
                data-cursor="hover"
                @click="toggleCat(gi)"
              >
                <span class="label__idx font-mono">{{ pad(gi + 1) }}</span>
                <span class="label__title font-display">{{ g.title }}</span>
                <span class="label__n font-mono">{{ g.items.length }}</span>
              </button>

              <ul class="cells">
                <li v-for="e in rows[gi]" :key="e.name" class="slot">
                  <button
                    :ref="(el) => setCell(e.name, el)"
                    type="button"
                    class="cell"
                    :class="[`is-${cellState(e) || 'idle'}`, { 'is-root': isRoot(e) }]"
                    :style="{ '--tone': e.tone, '--d': gi * 90 + e.c * 55, '--c': e.c }"
                    :aria-pressed="pinned?.kind === 'el' && pinned.name === e.name"
                    :aria-label="`${e.name} — ${e.cat}`"
                    data-cursor="hover"
                    @pointerenter="setHover({ kind: 'el', name: e.name })"
                    @pointermove="onCell"
                    @pointerleave="onCellLeave($event, e.name)"
                    @focus="setHover({ kind: 'el', name: e.name })"
                    @blur="clearHover({ kind: 'el', name: e.name })"
                    @click="pin({ kind: 'el', name: e.name })"
                  >
                    <span class="cell__num font-mono">{{ pad(e.num) }}</span>
                    <span class="cell__sym font-display">{{ e.sym }}</span>
                    <span class="cell__name">{{ e.name }}</span>
                  </button>
                </li>
                <li v-for="v in vacant(gi)" :key="`v-${v}`" class="slot slot--vacant" aria-hidden="true">
                  <span class="vacant" :style="{ '--d': gi * 90 + (rows[gi]!.length + v) * 55 }" />
                </li>
              </ul>
            </li>
          </ol>

          <!-- bonds, drawn over idle/dim cells and under the active ones -->
          <svg
            v-if="size.w"
            class="bonds"
            :width="size.w"
            :height="size.h"
            :viewBox="`0 0 ${size.w} ${size.h}`"
            aria-hidden="true"
          >
            <g :key="focusKey">
              <template v-for="(b, i) in bondPaths" :key="i">
                <path class="bond" :d="b.d" pathLength="1" :style="{ '--c': b.tone, '--i': i }" />
                <path class="bond bond--flow" :d="b.d" pathLength="1" :style="{ '--c': b.tone, '--i': i }" />
              </template>
            </g>
          </svg>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.stack__head {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: clamp(30px, 4.5vw, 56px);
}
.stack__intro {
  max-width: 58ch;
  color: var(--color-muted);
  font-size: clamp(0.98rem, 1.2vw, 1.12rem);
}

.stage {
  --label: clamp(150px, 15vw, 230px);
  --gutter: clamp(14px, 1.6vw, 24px);
  --gap: clamp(6px, 0.6vw, 9px);
}

/* ---------------- status bar ---------------- */
.bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-height: 28px;
  margin-bottom: 12px;
  font-size: 0.7rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-muted);
}
.bar__cap {
  display: inline-flex;
  align-items: center;
  gap: 0.9em;
  min-width: 0;
}
.bar__dot {
  flex: none;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--color-line);
  transition: background 0.4s;
}
.bar__dot.is-auto {
  background: var(--syn-comment);
  animation: ping 1.8s ease-out infinite;
}
@keyframes ping {
  0% {
    box-shadow: 0 0 0 0 color-mix(in srgb, var(--syn-comment) 55%, transparent);
  }
  100% {
    box-shadow: 0 0 0 9px transparent;
  }
}
.bar__text {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  color: var(--color-ink);
  animation: textIn 0.45s var(--ease-out) both;
}
@keyframes textIn {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
}
.bar__hint {
  opacity: 0.7;
}
.bar__reset {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 0.7em;
  padding: 0.35em 0.8em;
  border: 1px solid var(--color-line);
  border-radius: 99px;
  background: #fff;
  font-size: inherit;
  letter-spacing: inherit;
  text-transform: inherit;
  transition:
    background 0.3s,
    color 0.3s,
    border-color 0.3s;
}
.bar__reset:hover {
  background: var(--color-ink);
  border-color: var(--color-ink);
  color: #fff;
}
.bar__reset kbd {
  font: inherit;
  font-size: 0.85em;
  opacity: 0.55;
}

/* ---------------- table ---------------- */
.pt {
  position: relative;
  isolation: isolate;
}

.ruler {
  display: grid;
  grid-template-columns: var(--label) minmax(0, 1fr);
  gap: var(--gutter);
  margin-bottom: 8px;
  font-size: 0.6rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--color-muted);
  opacity: 0.75;
}
.ruler__lead {
  padding-left: 18px;
  align-self: end;
}
.ruler__ticks {
  display: grid;
  grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
  gap: var(--gap);
}
.ruler__ticks i {
  position: relative;
  padding-bottom: 7px;
  font-style: normal;
}
.ruler__ticks i::after {
  content: '';
  position: absolute;
  left: 0;
  bottom: 0;
  width: 1px;
  height: 5px;
  background: var(--color-muted);
}

.row {
  display: grid;
  grid-template-columns: var(--label) minmax(0, 1fr);
  gap: var(--gutter);
  padding-block: var(--gap);
  border-top: 1px solid var(--color-line);
}
.row:last-child {
  border-bottom: 1px solid var(--color-line);
}

/* ---- row label (also the discipline filter) ---- */
.label {
  position: relative;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  column-gap: 14px;
  align-self: stretch;
  padding: 0 8px 0 18px;
  text-align: left;
  color: rgba(32, 32, 32, 0.55);
  transition:
    color 0.4s,
    transform 0.5s var(--ease-out);
}
.label::before {
  content: '';
  position: absolute;
  left: 0;
  top: 14%;
  bottom: 14%;
  width: 3px;
  border-radius: 2px;
  background: var(--tone);
  transform: scaleY(0);
  transition: transform 0.55s var(--ease-out);
}
.row:hover .label::before,
.row.is-cat .label::before {
  transform: scaleY(1);
}
.row:hover .label {
  color: var(--color-ink);
}
.row.is-cat .label {
  color: var(--tone);
  transform: translateX(4px);
}
.row.is-off .label {
  color: rgba(32, 32, 32, 0.28);
}
.label:focus-visible {
  outline: 2px solid var(--tone);
  outline-offset: 2px;
  border-radius: 4px;
}
.label__idx {
  font-size: 0.68rem;
  letter-spacing: 0.08em;
  opacity: 0.8;
}
.label__title {
  font-size: clamp(1.2rem, 1.85vw, 1.85rem);
  line-height: 1.05;
}
.label__n {
  font-size: 0.68rem;
  min-width: 2.1em;
  padding: 0.15em 0.55em;
  text-align: center;
  border: 1px solid currentColor;
  border-radius: 99px;
  opacity: 0.7;
}

/* ---- cells ---- */
.cells {
  display: grid;
  grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
  gap: var(--gap);
}
.slot {
  min-width: 0;
}

.cell,
.vacant {
  display: block;
  width: 100%;
  aspect-ratio: 1 / 1.04;
  min-height: 84px;
  border-radius: 6px;
}

.cell {
  --p: 0;
  --rx: 0deg;
  --ry: 0deg;
  --gx: 50%;
  --gy: 50%;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: space-between;
  padding: 7px 9px 9px;
  overflow: hidden;
  text-align: left;
  color: var(--color-ink);
  background: #fbfbf9;
  border: 1px solid var(--color-line);
  box-shadow: inset 0 -2px 0 color-mix(in srgb, var(--tone) 55%, transparent);
  transform: perspective(640px) translateY(calc(var(--p) * -5px)) scale(calc(1 + var(--p) * 0.1)) rotateX(var(--rx))
    rotateY(var(--ry));
  transition:
    transform 0.3s var(--ease-out),
    background 0.35s,
    border-color 0.35s,
    box-shadow 0.35s,
    color 0.35s,
    opacity 0.5s,
    filter 0.5s;
}
.cell > span {
  position: relative;
  z-index: 1;
}

/* tinted glare that follows the pointer */
.cell::before {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(
    110px circle at var(--gx) var(--gy),
    color-mix(in srgb, var(--tone) 24%, transparent),
    transparent 70%
  );
  opacity: 0;
  transition: opacity 0.3s;
  pointer-events: none;
}
.cell:hover::before {
  opacity: 1;
}

/* column light-scan, replays every few seconds */
.cell::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, transparent 10%, color-mix(in srgb, var(--tone) 30%, transparent));
  opacity: 0;
  pointer-events: none;
}
.pt.is-live .cell::after {
  animation: scan 9s linear infinite;
  animation-delay: calc(var(--c) * 120ms + 2.6s);
}
.pt.is-paused .cell::after {
  animation-play-state: paused;
}
@keyframes scan {
  0% {
    opacity: 0;
  }
  4% {
    opacity: 1;
  }
  13%,
  100% {
    opacity: 0;
  }
}

.cell:hover,
.cell:focus-visible,
.cell.is-on {
  border-color: var(--tone);
  background: color-mix(in srgb, var(--tone) 9%, #fff);
}
.cell:focus-visible {
  outline: 2px solid var(--tone);
  outline-offset: 2px;
}
.cell.is-on {
  z-index: 3; /* above the bond layer */
  box-shadow:
    inset 0 -2px 0 var(--tone),
    0 14px 24px -18px var(--tone);
}
.cell.is-dim {
  opacity: 0.3;
  filter: saturate(0.1);
}
.cell.is-root {
  z-index: 4;
  color: #fff;
  background: var(--tone);
  border-color: var(--tone);
}
.cell.is-root .cell__sym,
.cell.is-root .cell__num,
.cell.is-root .cell__name {
  color: #fff;
}

.cell__num {
  font-size: 0.58rem;
  letter-spacing: 0.08em;
  color: var(--color-muted);
}
.cell__sym {
  font-size: clamp(1.45rem, 2.4vw, 2.35rem);
  line-height: 1;
  letter-spacing: -0.01em;
  color: var(--tone);
  transition: transform 0.5s var(--ease-out);
}
.cell:hover .cell__sym {
  transform: translateY(-2px) scale(1.06);
}
.cell__name {
  max-width: 100%;
  font-size: clamp(0.56rem, 0.74vw, 0.7rem);
  line-height: 1.22;
  color: var(--color-ink);
  overflow-wrap: break-word;
}

.vacant {
  position: relative;
  border: 1px dashed rgba(32, 32, 32, 0.13);
}
.vacant::after {
  content: '+';
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  font: 0.8rem var(--font-mono);
  color: rgba(32, 32, 32, 0.2);
}

/* crystallise — a diagonal wave from the top-left */
.pt:not(.is-live) .cell,
.pt:not(.is-live) .vacant {
  opacity: 0;
}
.pt.is-live .cell,
.pt.is-live .vacant {
  animation: cellIn 0.95s var(--ease-out) backwards;
  animation-delay: calc(var(--d) * 1ms + 120ms);
}
@keyframes cellIn {
  from {
    opacity: 0;
    transform: perspective(640px) translateY(28px) rotateX(-58deg) scale(0.7);
    filter: blur(6px);
  }
}

/* ---------------- bonds ---------------- */
.bonds {
  position: absolute;
  inset: 0;
  z-index: 2;
  pointer-events: none;
  overflow: visible;
}
.bond {
  fill: none;
  stroke: var(--c);
  stroke-width: 1.7;
  stroke-linecap: round;
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  animation: draw 0.85s var(--ease-out) forwards;
  animation-delay: calc(var(--i) * 110ms);
}
@keyframes draw {
  to {
    stroke-dashoffset: 0;
  }
}
.bond--flow {
  stroke-width: 4;
  stroke-dasharray: 0.06 1;
  stroke-dashoffset: 0.06;
  opacity: 0;
  animation: flow 2.2s linear infinite;
  animation-delay: calc(var(--i) * 110ms + 900ms);
}
@keyframes flow {
  0% {
    stroke-dashoffset: 0.06;
    opacity: 0;
  }
  10%,
  90% {
    opacity: 0.95;
  }
  100% {
    stroke-dashoffset: -1;
    opacity: 0;
  }
}

/* ---------------- tablet / mobile: stacked rows ---------------- */
@media (max-width: 1000px) {
  .ruler {
    display: none;
  }
  .row {
    grid-template-columns: minmax(0, 1fr);
    gap: 10px;
    padding-block: 14px;
  }
  .label {
    padding: 0 0 0 14px;
    min-height: 34px;
  }
  .label::before {
    top: 4px;
    bottom: 4px;
  }
  .label__n {
    justify-self: start;
    margin-left: 4px;
  }
  .label {
    grid-template-columns: auto auto auto 1fr;
  }
  .cells {
    grid-template-columns: repeat(auto-fill, minmax(86px, 1fr));
  }
  .slot--vacant {
    display: none;
  }
  .cell {
    min-height: 92px;
  }
  .cell__name {
    font-size: 0.64rem;
  }
  .cell__sym {
    font-size: 1.7rem;
  }
}
@media (max-width: 560px) {
  .bar__hint {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .cell,
  .vacant,
  .cell::after,
  .bond,
  .bond--flow,
  .bar__text,
  .bar__dot {
    animation: none !important;
  }
  .cell {
    transform: none !important;
    transition-duration: 0.01s;
  }
  .bond {
    stroke-dashoffset: 0;
  }
  .bond--flow {
    display: none;
  }
  .pt:not(.is-live) .cell,
  .pt:not(.is-live) .vacant {
    opacity: 1;
  }
}
</style>