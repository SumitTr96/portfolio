<script setup lang="ts">
/**
 * ScrambleText — characters resolve from random glyphs to the final
 * text every time the element scrolls into view (or once on
 * `site:ready` with trigger="load"). Pure rAF, respects reduced motion.
 */
const props = withDefaults(
  defineProps<{
    text: string
    as?: string
    trigger?: 'view' | 'load'
    duration?: number
    delay?: number
    chars?: string
    threshold?: number
  }>(),
  {
    as: 'span',
    trigger: 'view',
    duration: 850,
    delay: 0,
    chars: '!<>-_\\/[]{}=+*^?#01',
    threshold: 0.2,
  },
)

const host = ref<HTMLElement | null>(null)
const display = ref(props.text)

let frame = 0
let io: IntersectionObserver | null = null

function scramble() {
  // restart cleanly if a previous run is still animating
  cancelAnimationFrame(frame)

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    display.value = props.text
    return
  }

  const text = props.text
  const total = props.duration
  const step = total / Math.max(text.length, 1)
  const startAt = performance.now() + props.delay
  const pool = props.chars

  const tick = (now: number) => {
    const t = now - startAt
    if (t < 0) {
      frame = requestAnimationFrame(tick)
      return
    }
    let out = ''
    for (let i = 0; i < text.length; i++) {
      const c = text[i]
      if (c === ' ') {
        out += ' '
        continue
      }
      const settledAt = i * step * 0.6 + step * 3
      out += t >= settledAt ? c : pool[Math.floor(Math.random() * pool.length)]
    }
    display.value = out
    if (t < total + step * 3) {
      frame = requestAnimationFrame(tick)
    } else {
      display.value = text
    }
  }
  frame = requestAnimationFrame(tick)
}

onMounted(() => {
  if (props.trigger === 'load') {
    // loader already finished → run now, otherwise wait for the event
    if (!document.documentElement.classList.contains('is-loading')) {
      scramble()
    } else {
      window.addEventListener('site:ready', scramble, { once: true })
    }
    return
  }

  const el = host.value
  if (!el) return
  io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        // re-scramble every time the element enters the viewport
        if (entry.isIntersecting) scramble()
      }
    },
    { threshold: props.threshold },
  )
  io.observe(el)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  io?.disconnect()
  window.removeEventListener('site:ready', scramble)
})
</script>

<template>
  <component :is="as" ref="host" class="scramble" :aria-label="text">
    <span class="scramble__text" :data-text="text" aria-hidden="true"><span>{{ display }}</span></span>
  </component>
</template>

<style scoped>
.scramble {
  white-space: pre-wrap;
}
</style>