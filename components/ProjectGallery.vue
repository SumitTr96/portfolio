<script setup lang="ts">
import type { ProjectShot } from '~/config/site'

/**
 * ProjectGallery — full-bleed auto-sliding carousel.
 *
 * The screenshots fill the whole stage and slide to the next one every 3 s.
 * Hovering (or touching) the image pauses the slideshow; moving away resumes it.
 * Click the image to open the lightbox (← → to browse, Esc to close). The
 * slideshow also stays paused while the lightbox is open.
 * A screenshot that fails to load shows a labelled placeholder instead.
 */
const props = defineProps<{ shots: ProjectShot[]; title: string }>()

const INTERVAL = 3000

const nuxt = useNuxtApp()
const total = computed(() => props.shots.length)
const active = ref(0)
const open = ref(false)
const hovered = ref(false)
const failed = reactive<Record<number, boolean>>({})
const closeBtn = ref<HTMLButtonElement | null>(null)

const pad = (v: number) => String(v).padStart(2, '0')
const go = (d: number) => {
  active.value = (active.value + d + total.value) % total.value
}
const to = (i: number) => {
  active.value = i
}
const captionOf = (s: ProjectShot, i: number) => s.caption || `Screen ${i + 1}`
const lenis = () => (nuxt as any).$lenis

/* ---------- auto-slide (pauses on hover / lightbox) ---------- */
const paused = computed(() => hovered.value || open.value)
let timer: ReturnType<typeof setTimeout> | null = null

function clear() {
  if (timer) clearTimeout(timer)
  timer = null
}
function arm() {
  clear()
  if (paused.value || total.value < 2) return
  timer = setTimeout(() => {
    go(1)
  }, INTERVAL)
}
// restart the 3 s countdown whenever the slide changes or the pause state flips
watch([active, paused, total], arm)
onMounted(arm)

/* ---------- lightbox ---------- */
function openBox() {
  open.value = true
  lenis()?.stop()
  nextTick(() => closeBtn.value?.focus())
}

function closeBox() {
  open.value = false
  lenis()?.start()
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') closeBox()
  else if (e.key === 'ArrowRight') go(1)
  else if (e.key === 'ArrowLeft') go(-1)
}

watch(open, (v) => {
  if (v) window.addEventListener('keydown', onKey)
  else window.removeEventListener('keydown', onKey)
})

onBeforeUnmount(() => {
  clear()
  window.removeEventListener('keydown', onKey)
  if (open.value) lenis()?.start()
})
</script>

<template>
  <div class="gal">
    <div
      class="gal__view"
      role="group"
      aria-roledescription="carousel"
      :aria-label="`${title} screenshots`"
      @pointerenter="hovered = true"
      @pointerleave="hovered = false"
      @pointercancel="hovered = false"
    >
      <div class="gal__track" :style="{ transform: `translate3d(${-active * 100}%, 0, 0)` }">
        <button
          v-for="(s, i) in shots"
          :key="s.src"
          type="button"
          class="gal__slide"
          :aria-hidden="i !== active ? 'true' : undefined"
          :tabindex="i === active ? 0 : -1"
          :aria-label="`Enlarge: ${captionOf(s, i)}`"
          data-cursor-label="ZOOM"
          @click="openBox"
        >
          <img
            v-if="!failed[i]"
            class="gal__img"
            :src="s.src"
            :alt="s.alt || `${title} — ${captionOf(s, i)}`"
            :loading="i === 0 ? 'eager' : 'lazy'"
            draggable="false"
            @error="failed[i] = true"
          >
          <span v-else class="gal__ph">
            <span class="gal__ph-plus">+</span>
            <span class="gal__ph-path">{{ s.src }}</span>
          </span>
        </button>
      </div>

      <button type="button" class="gal__arrow gal__arrow--prev" aria-label="Previous screenshot" @click="go(-1)">←</button>
      <button type="button" class="gal__arrow gal__arrow--next" aria-label="Next screenshot" @click="go(1)">→</button>

      <div class="gal__badge font-mono" aria-live="polite">
        <span class="gal__count">{{ pad(active + 1) }}/{{ pad(total) }}</span>
        <span class="gal__name">{{ captionOf(shots[active]!, active) }}</span>
        <span class="gal__state">{{ paused ? 'paused' : 'auto' }}</span>
      </div>

      <div class="gal__dots" role="tablist" aria-label="Choose screenshot">
        <button
          v-for="(s, i) in shots"
          :key="`d-${s.src}`"
          type="button"
          role="tab"
          class="gal__dot"
          :class="{ 'is-on': i === active }"
          :aria-selected="i === active"
          :aria-label="captionOf(s, i)"
          @click="to(i)"
        >
          <i
            :key="`${i === active}-${paused}`"
            :class="{ 'is-run': i === active && total > 1, 'is-paused': paused }"
            :style="{ '--dur': `${INTERVAL}ms` }"
          />
        </button>
      </div>
    </div>

    <Teleport to="body">
      <Transition name="lb">
        <div
          v-if="open"
          class="lb"
          role="dialog"
          aria-modal="true"
          :aria-label="`${title} screenshots`"
          @click.self="closeBox"
        >
          <button ref="closeBtn" type="button" class="lb__close" @click="closeBox">Close</button>

          <figure class="lb__fig" @click.self="closeBox">
            <Transition name="lb-img" mode="out-in">
              <div :key="active" class="lb__frame">
                <img
                  v-if="!failed[active]"
                  class="lb__img"
                  :src="shots[active]!.src"
                  :alt="shots[active]!.alt || `${title} — ${captionOf(shots[active]!, active)}`"
                >
                <div v-else class="lb__ph">{{ shots[active]!.src }}</div>
              </div>
            </Transition>
            <figcaption class="lb__cap">
              <span>{{ pad(active + 1) }}/{{ pad(total) }}</span>
              <span>{{ captionOf(shots[active]!, active) }}</span>
            </figcaption>
          </figure>

          <button type="button" class="lb__nav lb__nav--prev" aria-label="Previous screenshot" @click="go(-1)">←</button>
          <button type="button" class="lb__nav lb__nav--next" aria-label="Next screenshot" @click="go(1)">→</button>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.gal {
  width: 100%;
}

/* ---------- the carousel: fills the whole section ---------- */
.gal__view {
  position: relative;
  width: 100%;
  overflow: hidden;
  border-radius: 12px;
  border: 1px solid var(--color-line);
  background: #eceae6;
  /* fills the stage: tall on desktop, 16:10 on small screens */
  aspect-ratio: 16 / 10;
  box-shadow: 0 18px 40px -26px rgba(20, 24, 40, 0.35);
}
@media (min-width: 900px) {
  .gal__view {
    aspect-ratio: auto;
    height: clamp(300px, calc(100svh - 250px), 820px);
  }
}

.gal__track {
  display: flex;
  width: 100%;
  height: 100%;
  transition: transform 0.8s var(--ease-inout, cubic-bezier(0.65, 0, 0.35, 1));
  will-change: transform;
}
.gal__slide {
  position: relative;
  flex: 0 0 100%;
  width: 100%;
  height: 100%;
  padding: 0;
  display: block;
  cursor: zoom-in;
}
.gal__slide:focus-visible {
  outline: 2px solid var(--accent, #4ec9b0);
  outline-offset: -3px;
}
.gal__img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top center;
  user-select: none;
}
.gal__ph {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  background: linear-gradient(
    135deg,
    color-mix(in srgb, var(--g1, #333) 55%, #1e1e1e),
    color-mix(in srgb, var(--g2, #222) 55%, #1e1e1e)
  );
}
.gal__ph-plus {
  font-size: 1.6rem;
  line-height: 1;
  color: var(--accent, #4ec9b0);
}
.gal__ph-path {
  max-width: 90%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-family: var(--font-mono);
  font-size: 0.7rem;
  color: #9da0a6;
}

/* arrows (fade in on hover) */
.gal__arrow {
  position: absolute;
  top: 50%;
  z-index: 3;
  width: 42px;
  height: 42px;
  margin-top: -21px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.25);
  background: rgba(14, 16, 20, 0.6);
  backdrop-filter: blur(6px);
  color: #fff;
  opacity: 0;
  transition:
    opacity 0.3s,
    background 0.3s,
    color 0.3s;
}
.gal__arrow--prev {
  left: 14px;
}
.gal__arrow--next {
  right: 14px;
}
.gal__view:hover .gal__arrow,
.gal__arrow:focus-visible {
  opacity: 1;
}
.gal__arrow:hover {
  background: #fff;
  color: #111;
}
@media (hover: none) {
  .gal__arrow {
    opacity: 0.85;
  }
}

/* caption badge */
.gal__badge {
  position: absolute;
  left: 14px;
  top: 14px;
  z-index: 3;
  display: flex;
  gap: 0.9em;
  align-items: center;
  max-width: calc(100% - 28px);
  padding: 0.45em 1em;
  border-radius: 99px;
  background: rgba(14, 16, 20, 0.72);
  backdrop-filter: blur(6px);
  font-size: 0.7rem;
  color: #c9ccd2;
  pointer-events: none;
}
.gal__count {
  color: var(--accent, #4ec9b0);
  font-variant-numeric: tabular-nums;
}
.gal__name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.gal__state {
  color: #8a8f98;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-size: 0.6rem;
}

/* progress dots */
.gal__dots {
  position: absolute;
  left: 14px;
  right: 14px;
  bottom: 12px;
  z-index: 3;
  display: flex;
  gap: 6px;
}
.gal__dot {
  position: relative;
  flex: 1;
  height: 14px;
  padding: 0;
  display: flex;
  align-items: center;
}
.gal__dot::before {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  height: 3px;
  border-radius: 3px;
  background: rgba(255, 255, 255, 0.28);
}
.gal__dot.is-on::before {
  background: rgba(255, 255, 255, 0.4);
}
.gal__dot i {
  position: relative;
  display: block;
  height: 3px;
  width: 0;
  border-radius: 3px;
  background: var(--accent, #4ec9b0);
}
.gal__dot.is-on i {
  width: 100%;
}
.gal__dot i.is-run {
  width: 0;
  animation: galFill var(--dur, 3000ms) linear forwards;
}
.gal__dot i.is-paused {
  animation-play-state: paused;
}
@keyframes galFill {
  to {
    width: 100%;
  }
}

/* ---------- lightbox ---------- */
.lb {
  position: fixed;
  inset: 0;
  z-index: 9000;
  display: grid;
  place-items: center;
  padding: clamp(56px, 8vh, 90px) clamp(16px, 6vw, 110px);
  background: rgba(14, 16, 20, 0.92);
  backdrop-filter: blur(10px);
  color: #d4d4d4;
}
.lb__close {
  position: absolute;
  top: clamp(14px, 3vh, 28px);
  right: clamp(16px, 4vw, 44px);
  font-family: var(--font-mono);
  font-size: 0.78rem;
  letter-spacing: 0.06em;
  color: #c9ccd2;
  border: 1px solid #3c3f46;
  border-radius: 99px;
  padding: 0.5em 1.2em;
  transition:
    background 0.3s,
    color 0.3s;
}
.lb__close:hover {
  background: #fff;
  color: #111;
}
.lb__close:focus-visible,
.lb__nav:focus-visible {
  outline: 2px solid #fff;
  outline-offset: 3px;
}
.lb__fig {
  margin: 0;
  display: grid;
  gap: 14px;
  justify-items: center;
  max-width: 100%;
}
.lb__frame {
  border: 1px solid #3c3c3c;
  border-radius: 12px;
  overflow: hidden;
  background: #1e1e1e;
  box-shadow: 0 40px 90px -30px #000;
}
.lb__img {
  display: block;
  max-width: min(1280px, 100%);
  max-height: 74svh;
  width: auto;
  height: auto;
}
.lb__ph {
  display: grid;
  place-items: center;
  width: min(900px, 80vw);
  aspect-ratio: 16 / 10;
  font-family: var(--font-mono);
  font-size: 0.8rem;
  color: #9da0a6;
}
.lb__cap {
  display: flex;
  gap: 1.1em;
  font-family: var(--font-mono);
  font-size: 0.78rem;
  color: #c9ccd2;
}
.lb__cap span:first-child {
  color: #9da0a6;
  font-variant-numeric: tabular-nums;
}
.lb__nav {
  position: absolute;
  top: 50%;
  width: 48px;
  height: 48px;
  margin-top: -24px;
  border: 1px solid #3c3f46;
  border-radius: 50%;
  font-size: 1.1rem;
  color: #c9ccd2;
  transition:
    background 0.3s,
    color 0.3s;
}
.lb__nav:hover {
  background: #fff;
  color: #111;
}
.lb__nav--prev {
  left: clamp(10px, 2.5vw, 36px);
}
.lb__nav--next {
  right: clamp(10px, 2.5vw, 36px);
}
@media (max-width: 700px) {
  .lb__nav {
    top: auto;
    bottom: 18px;
    margin-top: 0;
  }
}

.lb-enter-active,
.lb-leave-active {
  transition: opacity 0.35s ease;
}
.lb-enter-from,
.lb-leave-to {
  opacity: 0;
}
.lb-img-enter-active {
  transition:
    opacity 0.4s ease,
    transform 0.55s var(--ease-out);
}
.lb-img-leave-active {
  transition:
    opacity 0.18s ease,
    transform 0.18s ease;
}
.lb-img-enter-from {
  opacity: 0;
  transform: translateX(24px) scale(0.98);
}
.lb-img-leave-to {
  opacity: 0;
  transform: translateX(-24px);
}

@media (prefers-reduced-motion: reduce) {
  .gal__track {
    transition: none;
  }
}
</style>