<script setup lang="ts">
/**
 * CountUp — number that counts from 0 to `value` the first time it
 * scrolls into view. Single rAF burst, then idle.
 */
const props = withDefaults(
  defineProps<{ value: number; suffix?: string; duration?: number }>(),
  { suffix: '', duration: 1400 },
)

const el = ref<HTMLElement | null>(null)
const shown = ref(0)

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    shown.value = props.value
    return
  }
  const io = new IntersectionObserver(
    (entries) => {
      if (!entries[0]?.isIntersecting) return
      io.disconnect()
      const start = performance.now()
      const tick = (now: number) => {
        const t = Math.min((now - start) / props.duration, 1)
        shown.value = Math.round(props.value * (1 - Math.pow(1 - t, 3)))
        if (t < 1) requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    },
    { threshold: 0.4 },
  )
  if (el.value) io.observe(el.value)
})
</script>

<template>
  <span ref="el" class="tabular-nums">{{ shown }}{{ suffix }}</span>
</template>
