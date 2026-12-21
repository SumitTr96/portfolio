<script setup lang="ts">
/**
 * AppLoader — boot screen with a percentage counter, flickering binary
 * and progress bar. Exits with an upward wipe, then fires `site:ready`.
 */
const progress = ref(0)
const phase = ref('booting kernel')
const binary = ref('0110 1010 0011 0100')
const done = ref(false)
const gone = ref(false)

const phases = [
  'booting kernel',
  'compiling modules',
  'warming shaders',
  'hydrating interface',
  'ready',
]

let raf = 0
let flicker: ReturnType<typeof setInterval> | null = null

onMounted(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  flicker = setInterval(() => {
    binary.value = Array.from({ length: 3 }, () =>
      Math.random().toString(2).slice(2, 12),
    ).join('  ')
  }, 90)

  const start = performance.now()
  const duration = reduce ? 200 : 1900

  const tick = (now: number) => {
    const t = Math.min((now - start) / duration, 1)
    const eased = 1 - Math.pow(1 - t, 3)
    progress.value = Math.round(eased * 100)
    phase.value = phases[Math.min(Math.floor(t * phases.length), phases.length - 1)]
    if (t < 1) {
      raf = requestAnimationFrame(tick)
    } else {
      finish()
    }
  }
  raf = requestAnimationFrame(tick)
})

function finish() {
  if (flicker) clearInterval(flicker)
  done.value = true
  document.documentElement.classList.remove('is-loading')
  window.dispatchEvent(new Event('site:ready'))
  window.setTimeout(() => {
    gone.value = true
  }, 1100)
}

onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  if (flicker) clearInterval(flicker)
})
</script>

<template>
  <div v-if="!gone" class="loader" :class="{ 'loader--done': done }" aria-hidden="true">
    <div class="loader__inner">
      <div class="loader__top">
        <span>SYS.BOOT // v2.7</span>
        <span class="loader__binary">{{ binary }}</span>
      </div>

      <div class="loader__count">
        <span class="loader__num font-display">{{ String(progress).padStart(3, '0') }}</span>
        <span class="loader__pct">%</span>
      </div>

      <div class="loader__bottom">
        <div class="loader__bar">
          <div class="loader__fill" :style="{ transform: `scaleX(${progress / 100})` }" />
        </div>
        <div class="loader__phase">
          <span class="loader__phase-text">{{ phase }}</span>
          <span class="caret" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.loader {
  position: fixed;
  inset: 0;
  z-index: 100000;
  background: var(--color-void);
  color: var(--color-ink);
  display: flex;
  align-items: center;
  justify-content: center;
  transition:
    transform 0.9s var(--ease-inout),
    opacity 0.7s ease;
}
.loader--done {
  transform: translateY(-101%);
  opacity: 0.7;
}

.loader__inner {
  width: 100%;
  max-width: 1560px;
  padding-inline: var(--grid-margin);
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding-block: clamp(24px, 5vh, 56px);
  font-family: var(--font-mono);
  font-size: 0.72rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--syn-comment);
}

.loader__top {
  display: flex;
  justify-content: space-between;
  gap: 1em;
}
.loader__binary {
  color: var(--syn-constant);
  opacity: 0.65;
}

.loader__count {
  display: flex;
  align-items: baseline;
  align-self: center;
  color: var(--color-ink);
}
.loader__num {
  font-size: clamp(5rem, 18vw, 13rem);
  line-height: 0.85;
  letter-spacing: -0.02em;
  font-variant-numeric: tabular-nums;
}
.loader__pct {
  font-family: var(--font-mono);
  font-size: clamp(1.1rem, 3vw, 1.8rem);
  color: var(--syn-keyword);
  margin-left: 0.3em;
}

.loader__bottom {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.loader__bar {
  height: 2px;
  background: var(--color-line);
  overflow: hidden;
}
.loader__fill {
  height: 100%;
  width: 100%;
  background: linear-gradient(90deg, var(--color-accent), var(--color-accent-2));
  transform-origin: left;
}
.loader__phase {
  display: flex;
  align-items: center;
  gap: 0.5em;
}
</style>
