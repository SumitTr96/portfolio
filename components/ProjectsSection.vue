<script setup lang="ts">
import { site } from '~/config/site'
import type { Project } from '~/config/site'
import BlueprintStage from '~/components/BlueprintStage.vue'

/**
 * ProjectsSection — "blueprint reel".
 *
 * Desktop: the section pins to the viewport. Scrolling steps through the
 * projects: the left rail advances (its line fills as you go) while the stage
 * on the right wipes to the next project's live architecture diagram, with
 * request packets flowing through it. The stage tilts toward the pointer and a
 * spotlight follows it. Hover a node to trace its connections.
 *
 * Mobile / narrow: a plain stacked list, each project with its own diagram.
 * No JS scroll-pinning there.
 */
const projects = site.projects
const n = projects.length
const nuxt = useNuxtApp()

const track = ref<HTMLElement | null>(null)
const root = ref<HTMLElement | null>(null)
const stageEl = ref<HTMLElement | null>(null)
const active = ref(0)

const current = computed(() => projects[Math.min(active.value, n - 1)] as Project)
const accentOf = (p: Project) => p.accent ?? p.gradient[0]
const pad = (v: number) => String(v).padStart(2, '0')
const counter = computed(() => `${pad(active.value + 1)} / ${pad(n)}`)
const fileName = computed(
  () =>
    current.value.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') + '.blueprint',
)

/* ---------- scroll → active project ---------- */
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
let raf = 0

function measure() {
  const el = track.value
  const host = root.value
  if (!el || !host || !n) return
  const r = el.getBoundingClientRect()
  const dist = Math.max(r.height - window.innerHeight, 1)
  const p = clamp(-r.top / dist)
  const raw = p * n
  const idx = Math.min(n - 1, Math.floor(raw))
  host.style.setProperty('--k', clamp(raw - idx).toFixed(3))
  if (idx !== active.value) active.value = idx
}

function schedule() {
  if (raf) return
  raf = requestAnimationFrame(() => {
    raf = 0
    measure()
  })
}

function goTo(i: number) {
  const el = track.value
  if (!el) return
  const top = el.getBoundingClientRect().top + window.scrollY
  const dist = Math.max(el.offsetHeight - window.innerHeight, 1)
  const y = top + dist * ((i + 0.5) / n)
  const lenis = (nuxt as any).$lenis
  if (lenis) lenis.scrollTo(y, { duration: 1.3 })
  else window.scrollTo({ top: y, behavior: 'smooth' })
}

/* ---------- pointer tilt + spotlight ---------- */
let canTilt = false

function onMove(e: PointerEvent) {
  const el = stageEl.value
  if (!el || !canTilt) return
  const r = el.getBoundingClientRect()
  const nx = (e.clientX - r.left) / r.width
  const ny = (e.clientY - r.top) / r.height
  el.style.setProperty('--ry', `${((nx - 0.5) * 6).toFixed(2)}deg`)
  el.style.setProperty('--rx', `${((0.5 - ny) * 5).toFixed(2)}deg`)
  el.style.setProperty('--mx', `${(nx * 100).toFixed(1)}%`)
  el.style.setProperty('--my', `${(ny * 100).toFixed(1)}%`)
}

function onLeave() {
  const el = stageEl.value
  if (!el) return
  el.style.setProperty('--ry', '0deg')
  el.style.setProperty('--rx', '0deg')
}

onMounted(() => {
  canTilt =
    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  measure()
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule)
  // layout shifts once the loader leaves
  window.addEventListener('site:ready', schedule, { once: true })
})

onBeforeUnmount(() => {
  if (raf) cancelAnimationFrame(raf)
  window.removeEventListener('scroll', schedule)
  window.removeEventListener('resize', schedule)
  window.removeEventListener('site:ready', schedule)
})
</script>

<template>
  <section id="work" ref="root" class="section work">
    <div class="shell">
      <header class="work__head">
        <div class="work__title">
          <p class="eyebrow">
            <ScrambleText text="03 — selected work" :duration="700" />
          </p>
          <h2 class="font-display text-h2" v-reveal>
            <ScrambleText text="Things I’ve shipped" :duration="1000" :delay="120" />
          </h2>
        </div>
        <p class="work__intro" v-reveal>
          Three production systems, drawn as they run. Each line is a request path — hover a block to trace it.
        </p>
      </header>
    </div>

    <!-- ===== desktop: pinned, scroll-driven ===== -->
    <div ref="track" class="work__track" :style="{ '--n': n }">
      <div class="work__pin">
        <div class="shell work__grid">
          <nav class="rail" aria-label="Selected projects">
            <p class="rail__count font-mono" aria-live="polite">
              <span>{{ counter }}</span>
              <span class="rail__hint">scroll to switch</span>
            </p>

            <ol class="rail__list">
              <li
                v-for="(p, i) in projects"
                :key="p.index"
                class="rail__item"
                :class="{ 'is-active': i === active, 'is-done': i < active }"
                :style="{ '--tone': p.gradient[0] }"
              >
                <span class="rail__fill" aria-hidden="true" />

                <p class="rail__meta font-mono">
                  <span>{{ p.index }}</span>
                  <span>{{ p.year }}</span>
                </p>

                <h3 class="rail__title font-display">
                  <button
                    type="button"
                    class="rail__btn"
                    :aria-current="i === active ? 'true' : undefined"
                    data-cursor-label="SHOW"
                    @click="goTo(i)"
                  >
                    {{ p.title }}
                  </button>
                </h3>

                <div class="rail__more" :inert="i !== active ? true : undefined">
                  <div class="rail__more-in">
                    <p class="rail__role font-mono">{{ p.role }}</p>
                    <p class="rail__blurb code-copy">{{ p.blurb }}</p>
                    <a class="u-link rail__open" :href="p.link" data-cursor-label="VIEW">
                      <span class="u-link__label">View project</span>
                      <span class="u-link__arrow" aria-hidden="true">↗</span>
                    </a>
                  </div>
                </div>
              </li>
            </ol>
          </nav>

          <div
            ref="stageEl"
            class="stage"
            @pointermove="onMove"
            @pointerleave="onLeave"
          >
            <div class="panel stage__card">
              <!-- one tint per project so the glow cross-fades -->
              <div
                v-for="(p, i) in projects"
                :key="`tint-${p.index}`"
                class="stage__tint"
                :class="{ 'is-on': i === active }"
                :style="{ '--g1': p.gradient[0], '--g2': p.gradient[1], '--accent': accentOf(p) }"
                aria-hidden="true"
              />
              <div class="stage__spot" :style="{ '--accent': accentOf(current) }" aria-hidden="true" />

              <div class="panel__bar">
                <span class="panel__dots"><i /><i /><i /></span>
                <ScrambleText :key="active" class="panel__file" :text="fileName" :duration="650" />
                <span class="panel__live"><i class="dot-live" aria-hidden="true" />running</span>
              </div>

              <Transition name="wk-scene" mode="out-in">
                <BlueprintStage :key="active" :project="current" />
              </Transition>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ===== mobile: stacked list ===== -->
    <div class="shell">
      <ol class="mob">
        <li v-for="p in projects" :key="`m-${p.index}`" class="mob__item" :style="{ '--tone': p.gradient[0] }">
          <p class="mob__meta font-mono">
            <span>{{ p.index }}</span>
            <span>{{ p.year }}</span>
          </p>
          <h3 class="mob__title font-display">{{ p.title }}</h3>
          <p class="mob__role font-mono">{{ p.role }}</p>
          <p class="mob__blurb code-copy">{{ p.blurb }}</p>

          <div class="panel mob__panel">
            <div
              class="stage__tint is-on"
              :style="{ '--g1': p.gradient[0], '--g2': p.gradient[1] }"
              aria-hidden="true"
            />
            <div class="panel__bar">
              <span class="panel__dots"><i /><i /><i /></span>
              <span class="panel__file">{{ p.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') }}.blueprint</span>
            </div>
            <BlueprintStage :project="p" vertical />
          </div>

          <a class="u-link mob__open" :href="p.link">
            <span class="u-link__label">View project</span>
            <span class="u-link__arrow" aria-hidden="true">↗</span>
          </a>
        </li>
      </ol>

      <p class="work__more" v-reveal="{ variant: 'fade' }">
        <span class="chip">+ more under NDA — ask me</span>
      </p>
    </div>
  </section>
</template>

<style scoped>
/* ---------- header ---------- */
.work__head {
  display: grid;
  gap: 22px;
  align-items: end;
  margin-bottom: clamp(34px, 6vh, 72px);
}
.work__title {
  display: flex;
  flex-direction: column;
  gap: 18px;
}
.work__intro {
  max-width: 44ch;
  color: var(--color-muted);
  font-size: clamp(0.98rem, 1.2vw, 1.1rem);
}
@media (min-width: 900px) {
  .work__head {
    grid-template-columns: 1fr auto;
  }
  .work__intro {
    justify-self: end;
    padding-bottom: 0.5em;
  }
}

/* ---------- shared dark panel (editor look, matches .term) ---------- */
.panel {
  position: relative;
  overflow: hidden;
  background: #fbfbf9;
  color: var(--color-ink);
  border: 1px solid var(--color-line);
  border-radius: 14px;
  isolation: isolate;
}
.panel__bar {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 11px 16px;
  background: rgba(255, 255, 255, 0.8);
  border-bottom: 1px solid var(--color-line);
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.04em;
  color: var(--color-muted);
}
.panel__dots {
  display: flex;
  gap: 6px;
}
.panel__dots i {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #cfcfca;
}
.panel__file {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--color-ink);
}
.panel__live {
  display: inline-flex;
  align-items: center;
  gap: 0.6em;
  color: var(--color-add);
}
.panel__live .dot-live {
  background: var(--color-add);
  animation: none;
}

.stage__tint {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.9s var(--ease-out);
  background:
    radial-gradient(70% 90% at 90% 0%, color-mix(in srgb, var(--g1) 70%, transparent), transparent 70%),
    radial-gradient(60% 80% at 0% 100%, color-mix(in srgb, var(--g2) 60%, transparent), transparent 70%);
}
.stage__tint.is-on {
  opacity: 0.2;
}
/* faint dot grid for a blueprint feel */
.panel::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  background-image: radial-gradient(rgba(32, 32, 32, 0.08) 1px, transparent 1px);
  background-size: 22px 22px;
}

/* ---------- desktop pinned reel ---------- */
.work__track,
.rail,
.stage {
  display: none;
}
.mob {
  display: grid;
  gap: clamp(44px, 9vw, 72px);
}

@media (min-width: 900px) {
  .mob {
    display: none;
  }
  .work__track {
    display: block;
    height: calc(100svh + var(--n, 3) * 75svh);
  }
  .work__pin {
    position: sticky;
    top: 0;
    height: 100svh;
    display: flex;
    align-items: center;
    padding-top: 76px;
    padding-bottom: 28px;
  }
  .work__grid {
    display: grid;
    grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
    gap: clamp(32px, 5vw, 84px);
    align-items: center;
  }
  .rail {
    display: block;
  }
  .stage {
    display: block;
    perspective: 1400px;
    --bp-max: max(250px, calc(100svh - 400px));
  }
}

/* ---- rail ---- */
.rail__count {
  display: flex;
  align-items: baseline;
  gap: 1.2em;
  margin-bottom: clamp(18px, 3vh, 34px);
  font-size: 0.78rem;
  letter-spacing: 0.1em;
  color: var(--syn-number);
}
.rail__hint {
  color: var(--color-muted);
  letter-spacing: 0.04em;
}

.rail__item {
  position: relative;
  padding: 0 0 clamp(14px, 2.4vh, 26px) clamp(20px, 2.4vw, 32px);
  border-left: 1px solid var(--color-line);
}
.rail__item + .rail__item {
  padding-top: clamp(10px, 1.6vh, 18px);
}
.rail__fill {
  position: absolute;
  left: -1px;
  top: 0;
  bottom: 0;
  width: 3px;
  background: var(--tone);
  transform: scaleY(0);
  transform-origin: top;
  transition: transform 0.5s var(--ease-out);
}
.rail__item.is-done .rail__fill {
  transform: scaleY(1);
  opacity: 0.35;
}
.rail__item.is-active .rail__fill {
  transform: scaleY(var(--k, 0));
  /* follows the scroll directly, so no easing lag */
  transition: none;
}

.rail__meta {
  display: flex;
  gap: 1.4em;
  font-size: 0.72rem;
  letter-spacing: 0.08em;
  color: var(--color-muted);
  transition: color 0.4s;
}
.rail__item.is-active .rail__meta {
  color: var(--tone);
}

.rail__title {
  margin-top: 0.15em;
  font-size: clamp(1.9rem, 3.5vw, 3.2rem);
  line-height: 1.02;
}
.rail__btn {
  display: block;
  text-align: left;
  font: inherit;
  color: rgba(32, 32, 32, 0.3);
  transition:
    color 0.5s var(--ease-out),
    transform 0.6s var(--ease-out);
}
.rail__btn:hover {
  color: rgba(32, 32, 32, 0.7);
}
.rail__item.is-active .rail__btn {
  color: var(--color-ink);
  transform: translateX(6px);
}
.rail__btn:focus-visible {
  outline: 2px solid var(--tone);
  outline-offset: 4px;
  border-radius: 4px;
}

.rail__more {
  display: grid;
  grid-template-rows: 0fr;
  opacity: 0;
  transition:
    grid-template-rows 0.7s var(--ease-out),
    opacity 0.35s;
}
.rail__item.is-active .rail__more {
  grid-template-rows: 1fr;
  opacity: 1;
  transition-delay: 0s, 0.2s;
}
.rail__more-in {
  min-height: 0;
  overflow: hidden;
}
.rail__role {
  margin-top: 1em;
  font-size: 0.74rem;
  letter-spacing: 0.04em;
  color: var(--syn-function);
}
.rail__blurb {
  margin-top: 0.7em;
  max-width: 54ch;
  color: var(--syn-variable);
  font-size: 0.86rem;
  line-height: 1.75;
}
.rail__open {
  margin-top: 1.1em;
  margin-bottom: 4px;
  font-family: var(--font-mono);
  font-size: 0.8rem;
  color: var(--tone);
}

/* ---- stage ---- */
.stage__card {
  transform: rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg));
  transition: transform 0.35s var(--ease-out);
  will-change: transform;
  box-shadow: 0 30px 60px -34px rgba(10, 14, 30, 0.35);
}
.stage__spot {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  background: radial-gradient(
    420px circle at var(--mx, 75%) var(--my, 15%),
    color-mix(in srgb, var(--accent) 14%, transparent),
    transparent 65%
  );
  transition: background 0.2s;
}

/* ---------- mobile list ---------- */
.mob__item {
  display: grid;
  gap: 0;
}
.mob__meta {
  display: flex;
  gap: 1.4em;
  font-size: 0.72rem;
  letter-spacing: 0.08em;
  color: var(--tone);
}
.mob__title {
  margin-top: 0.2em;
  font-size: clamp(1.9rem, 8vw, 2.6rem);
  line-height: 1.04;
  color: var(--color-ink);
}
.mob__role {
  margin-top: 0.8em;
  font-size: 0.74rem;
  color: var(--syn-function);
}
.mob__blurb {
  margin-top: 0.6em;
  margin-bottom: 20px;
  color: var(--syn-variable);
  font-size: 0.84rem;
}
.mob__open {
  margin-top: 18px;
  justify-self: start;
  font-family: var(--font-mono);
  font-size: 0.8rem;
  color: var(--tone);
}

.work__more {
  margin-top: clamp(28px, 5vh, 52px);
}

@media (prefers-reduced-motion: reduce) {
  .stage__card {
    transform: none;
  }
}
</style>

<!-- transition classes live outside scoped CSS: they're applied to the child component's root -->
<style>
.wk-scene-enter-active {
  transition:
    opacity 0.35s ease,
    clip-path 0.85s var(--ease-inout);
}
.wk-scene-leave-active {
  transition:
    opacity 0.22s ease,
    transform 0.22s ease;
}
.wk-scene-enter-from {
  opacity: 0;
  clip-path: inset(0 100% 0 0);
}
.wk-scene-enter-to {
  clip-path: inset(0 0 0 0);
}
.wk-scene-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>