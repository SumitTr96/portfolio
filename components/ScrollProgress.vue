<script setup lang="ts">
/**
 * ScrollProgress — fixed vertical progress bar (right edge, desktop only).
 *
 * Progress is read live from the document (scrollY / scrollable height), and
 * re-measured whenever the page height changes (pinned sections, fonts,
 * images), so it only reaches 100% at the very bottom of the page.
 */
const fillEl = ref<HTMLElement | null>(null)
const pctEl = ref<HTMLElement | null>(null)

let raf = 0
let target = 0
let shown = 0
let reduce = false
let ro: ResizeObserver | null = null

function measure() {
  const el = document.documentElement
  const max = el.scrollHeight - window.innerHeight
  target = max > 1 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
}

function paint() {
  raf = 0
  const diff = target - shown
  shown = reduce || Math.abs(diff) < 0.0005 ? target : shown + diff * 0.18

  if (fillEl.value) fillEl.value.style.transform = `translate3d(0, ${(shown - 1) * 100}%, 0)`
  if (pctEl.value) pctEl.value.textContent = `${Math.round(shown * 100)}%`

  if (shown !== target) raf = requestAnimationFrame(paint)
}

function update() {
  measure()
  if (!raf) raf = requestAnimationFrame(paint)
}

onMounted(() => {
  reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  update()
  window.addEventListener('scroll', update, { passive: true })
  window.addEventListener('resize', update, { passive: true })
  window.addEventListener('load', update)
  ro = new ResizeObserver(update)
  ro.observe(document.body)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', update)
  window.removeEventListener('resize', update)
  window.removeEventListener('load', update)
  ro?.disconnect()
  cancelAnimationFrame(raf)
})
</script>

<template>
  <aside class="progress" aria-hidden="true">
    <div class="progress__pct" ref="pctEl">0%</div>
    <div class="progress__bar">
      <div class="progress__inner">
        <div ref="fillEl" class="progress__fill" />
      </div>
    </div>
  </aside>
</template>

<style scoped>
.progress {
  position: fixed;
  right: clamp(12px, 1.6vw, 28px);
  top: 50%;
  transform: translateY(-50%);
  z-index: 800;
  display: none;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}
@media (min-width: 1080px) {
  .progress {
    display: flex;
  }
}

.progress__pct {
  font-family: var(--font-mono);
  font-size: 0.62rem;
  letter-spacing: 0.12em;
  color: var(--color-accent);
  writing-mode: vertical-rl;
}

/* hollow bar: bordered track, same-colour fill */
.progress__bar {
  box-sizing: border-box;
  width: 14px;
  height: 26vh;
  padding: 2px;
  border: 1.5px solid var(--color-accent);
  border-radius: 99px;
}
.progress__inner {
  width: 100%;
  height: 100%;
  border-radius: 99px;
  overflow: hidden;
}
.progress__fill {
  width: 100%;
  height: 100%;
  border-radius: 99px;
  background: var(--color-accent);
  transform: translate3d(0, -100%, 0);
  will-change: transform;
}
</style>