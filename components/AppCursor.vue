<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const hoverLabel = ref('')
const isIdle = ref(false)
const isHovering = computed(() => Boolean(hoverLabel.value))

const tokens = ['BUILD', '01', 'SHIP', 'API', '404', 'DESIGN', '{ }', 'FAST', 'v2', 'CODE', '∞', '010']
const positions = [
  { x: 16, y: -24 },
  { x: -42, y: -30 },
  { x: 26, y: 16 },
  { x: -48, y: 18 },
  { x: 4, y: 34 },
  { x: 42, y: -8 },
]
const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789{}[]<>/+-_'
const snippets = ref(positions.map((position, index) => ({
  text: '',
  position,
  visible: false,
  index,
})))

let idleTimer: ReturnType<typeof setTimeout> | undefined
let timers: ReturnType<typeof setTimeout>[] = []
let pointerX = 0
let pointerY = 0
let raf = 0
let cycle = 0

function clearTimers() {
  timers.forEach(clearTimeout)
  timers = []
}

function schedule(fn: () => void, delay: number) {
  timers.push(setTimeout(fn, delay))
}

function scrambleIn(slot: number, token: string) {
  const item = snippets.value[slot]
  if (!item) return
  item.visible = true
  let frame = 0
  const total = Math.max(5, token.length * 3)
  const animate = () => {
    if (!isIdle.value || isHovering.value) return
    frame++
    const settled = Math.floor((frame / total) * token.length)
    item.text = token.split('').map((character, index) => {
      if (index < settled) return character
      return chars[Math.floor(Math.random() * chars.length)]
    }).join('')
    if (frame < total) {
      schedule(animate, 38 + Math.random() * 55)
    } else {
      item.text = token
      schedule(() => {
        item.visible = false
        item.text = ''
      }, 650 + Math.random() * 700)
    }
  }
  animate()
}

function runScrambleCycle() {
  if (!isIdle.value || isHovering.value) return
  clearTimers()
  snippets.value.forEach((item) => {
    item.visible = false
    item.text = ''
  })
  const count = 3 + Math.floor(Math.random() * 3)
  const chosen = [...Array(snippets.value.length).keys()].sort(() => Math.random() - 0.5).slice(0, count)
  chosen.forEach((slot, index) => {
    const token = tokens[(cycle + slot + Math.floor(Math.random() * tokens.length)) % tokens.length]
    schedule(() => scrambleIn(slot, token), index * (90 + Math.random() * 150) + Math.random() * 180)
  })
  cycle++
  schedule(runScrambleCycle, 2100 + Math.random() * 1100)
}

function startIdle() {
  if (idleTimer) clearTimeout(idleTimer)
  idleTimer = setTimeout(() => {
    if (isHovering.value) return
    isIdle.value = true
    runScrambleCycle()
  }, 600)
}

function stopIdle() {
  if (idleTimer) clearTimeout(idleTimer)
  idleTimer = undefined
  clearTimers()
  isIdle.value = false
  snippets.value.forEach((item) => {
    item.visible = false
    item.text = ''
  })
}

function onMove(event: PointerEvent) {
  pointerX = event.clientX
  pointerY = event.clientY
  const target = event.target as HTMLElement | null
  const interactive = target?.closest<HTMLElement>(
    'a, button, [role="button"], [data-cursor="hover"], [data-cursor-label], summary',
  )
  const labelTarget = target?.closest<HTMLElement>('[data-cursor-label]')
  hoverLabel.value = interactive ? (labelTarget?.dataset.cursorLabel || 'VIEW') : ''

  if (raf) cancelAnimationFrame(raf)
  raf = requestAnimationFrame(() => {
    document.documentElement.style.setProperty('--cursor-x', `${pointerX}px`)
    document.documentElement.style.setProperty('--cursor-y', `${pointerY}px`)
  })

  if (isHovering.value) stopIdle()
  else if (!isIdle.value) startIdle()
}

function onLeave() {
  hoverLabel.value = ''
  stopIdle()
}

onMounted(() => {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
  document.documentElement.classList.add('cursor-on')
  window.addEventListener('pointermove', onMove, { passive: true })
  document.addEventListener('pointerleave', onLeave)
  startIdle()
})

onBeforeUnmount(() => {
  window.removeEventListener('pointermove', onMove)
  document.removeEventListener('pointerleave', onLeave)
  if (raf) cancelAnimationFrame(raf)
  stopIdle()
  document.documentElement.classList.remove('cursor-on')
})
</script>

<template>
  <div class="cursor-dot" aria-hidden="true" />
  <div class="cursor-caption" :class="{ 'is-visible': isHovering }" aria-hidden="true">
    {{ hoverLabel }}
  </div>
  <div
    v-for="snippet in snippets"
    :key="snippet.index"
    class="cursor-idle-text"
    :class="{ 'is-visible': isIdle && !isHovering && snippet.visible }"
    :style="{
      '--idle-x': `${snippet.position.x}px`,
      '--idle-y': `${snippet.position.y}px`,
    }"
    aria-hidden="true"
  >
    {{ snippet.text }}
  </div>
</template>

<style>
/* The dot follows the pointer via --cursor-x / --cursor-y (set in onMove). */
.cursor-dot {
  transform: translate3d(var(--cursor-x, -100px), var(--cursor-y, -100px), 0);
  will-change: transform;
}

/* Hover caption + idle scramble snippets are overlays: they must be
   position: fixed so they never take part in page layout (otherwise they
   push <main> down and the page height keeps changing). */
.cursor-caption,
.cursor-idle-text {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 99998;
  pointer-events: none;
  white-space: nowrap;
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  opacity: 0;
  transition: opacity 0.2s;
  will-change: transform, opacity;
}

.cursor-caption {
  color: var(--color-ink);
  transform: translate3d(
    calc(var(--cursor-x, -100px) + 16px),
    calc(var(--cursor-y, -100px) + 14px),
    0
  );
}
.cursor-caption.is-visible {
  opacity: 1;
}

.cursor-idle-text {
  color: var(--color-accent);
  transform: translate3d(
    calc(var(--cursor-x, -100px) + var(--idle-x, 0px)),
    calc(var(--cursor-y, -100px) + var(--idle-y, 0px)),
    0
  );
}
.cursor-idle-text.is-visible {
  opacity: 0.85;
}
</style>