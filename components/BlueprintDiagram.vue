<script setup lang="ts">
import type { BlueprintTier } from '~/config/site'

/**
 * BlueprintDiagram — draws a project's architecture as a layered node graph.
 *
 * Tiers become columns (or rows when `vertical`), every node links to the
 * nodes of the next tier, and small "request" packets travel along each link
 * (SVG SMIL, so no JS runs per frame). Hover a node to trace its connections.
 *
 * Node labels may use "|" to break into two lines: 'Duplicate|detection'.
 */
const props = withDefaults(
  defineProps<{
    tiers: BlueprintTier[]
    vertical?: boolean
    accent?: string
  }>(),
  { vertical: false, accent: '#4ec9b0' },
)

interface GNode {
  id: string
  tier: number
  lines: string[]
  cx: number
  cy: number
}
interface GEdge {
  id: string
  from: string
  to: string
  d: string
  tier: number
  dur: number
  begin: number
}
interface GMark {
  tier: number
  name: string
  x: number
  y: number
  anchor: 'middle' | 'start'
}

const NH = 48
const nw = computed(() => (props.vertical ? 104 : 142))
const dims = computed(() => (props.vertical ? { w: 360, h: 520 } : { w: 760, h: 420 }))

const layout = computed(() => {
  const { w, h } = dims.value
  const W = nw.value
  const L = props.tiers.length
  const nodes: GNode[] = []

  props.tiers.forEach((tier, i) => {
    const k = tier.nodes.length
    tier.nodes.forEach((label, j) => {
      let cx: number
      let cy: number
      if (!props.vertical) {
        const pm = W / 2 + 14
        cx = L > 1 ? pm + ((w - pm * 2) * i) / (L - 1) : w / 2
        cy = 64 + ((h - 64 - 28) * (j + 0.5)) / k
      } else {
        const pm = NH / 2 + 34
        cy = L > 1 ? pm + ((h - pm * 2) * i) / (L - 1) : h / 2
        const side = W / 2 + 10
        cx = k === 1 ? w / 2 : side + ((w - side * 2) * j) / (k - 1)
      }
      nodes.push({ id: `${i}-${j}`, tier: i, lines: label.split('|'), cx, cy })
    })
  })

  const edges: GEdge[] = []
  let n = 0
  for (let i = 0; i < L - 1; i++) {
    const from = nodes.filter((x) => x.tier === i)
    const to = nodes.filter((x) => x.tier === i + 1)
    for (const a of from) {
      for (const b of to) {
        let d: string
        if (!props.vertical) {
          const x1 = a.cx + W / 2
          const y1 = a.cy
          const x2 = b.cx - W / 2
          const y2 = b.cy
          const dx = (x2 - x1) * 0.5
          d = `M${x1} ${y1} C${x1 + dx} ${y1} ${x2 - dx} ${y2} ${x2} ${y2}`
        } else {
          const x1 = a.cx
          const y1 = a.cy + NH / 2
          const x2 = b.cx
          const y2 = b.cy - NH / 2
          const dy = (y2 - y1) * 0.5
          d = `M${x1} ${y1} C${x1} ${y1 + dy} ${x2} ${y2 - dy} ${x2} ${y2}`
        }
        edges.push({
          id: `${a.id}>${b.id}`,
          from: a.id,
          to: b.id,
          d,
          tier: i,
          dur: 2.2 + (n % 4) * 0.45,
          begin: -((n * 0.61) % 2.2),
        })
        n++
      }
    }
  }

  const marks: GMark[] = props.tiers.map((tier, i) => {
    const first = nodes.find((x) => x.tier === i)
    if (!first) return { tier: i, name: tier.name, x: 0, y: 0, anchor: 'middle' }
    return props.vertical
      ? { tier: i, name: tier.name, x: 10, y: first.cy - NH / 2 - 8, anchor: 'start' }
      : { tier: i, name: tier.name, x: first.cx, y: 24, anchor: 'middle' }
  })

  return { nodes, edges, marks, w, h }
})

/* ---- hover tracing ---- */
const hot = ref<string | null>(null)

const lit = computed(() => {
  const set = new Set<string>()
  if (!hot.value) return set
  set.add(hot.value)
  for (const e of layout.value.edges) {
    if (e.from === hot.value) set.add(e.to)
    if (e.to === hot.value) set.add(e.from)
  }
  return set
})

const isHotEdge = (e: GEdge) => hot.value !== null && (e.from === hot.value || e.to === hot.value)

const ariaLabel = computed(
  () =>
    'Architecture: ' +
    props.tiers.map((t) => `${t.name} (${t.nodes.map((n) => n.replace('|', ' ')).join(', ')})`).join(' to '),
)
</script>

<template>
  <svg
    class="bp"
    :class="{ 'is-tracing': hot !== null }"
    :viewBox="`0 0 ${layout.w} ${layout.h}`"
    :style="{ '--accent': accent }"
    preserveAspectRatio="xMidYMid meet"
    role="img"
    :aria-label="ariaLabel"
  >
    <!-- tier guides + names -->
    <g aria-hidden="true">
      <template v-for="m in layout.marks" :key="`g-${m.tier}`">
        <line
          v-if="!vertical"
          class="bp__guide"
          :x1="m.x"
          :x2="m.x"
          y1="38"
          :y2="layout.h - 14"
        />
        <line
          v-else
          class="bp__guide"
          x1="10"
          :x2="layout.w - 10"
          :y1="m.y + 8 + NH / 2"
          :y2="m.y + 8 + NH / 2"
        />
        <text
          class="bp__tier"
          :x="m.x"
          :y="m.y"
          :text-anchor="m.anchor"
          :style="{ '--t': m.tier }"
        >
          {{ m.name }}
        </text>
      </template>
    </g>

    <!-- links -->
    <g aria-hidden="true">
      <path
        v-for="e in layout.edges"
        :key="e.id"
        class="bp__edge"
        :class="{ 'is-hot': isHotEdge(e), 'is-dim': hot !== null && !isHotEdge(e) }"
        :d="e.d"
        :pathLength="1"
        :style="{ '--t': e.tier }"
      />
    </g>

    <!-- travelling requests -->
    <g aria-hidden="true">
      <circle
        v-for="e in layout.edges"
        :key="`p-${e.id}`"
        class="bp__pkt"
        :class="{ 'is-dim': hot !== null && !isHotEdge(e) }"
        r="3"
        :style="{ '--t': e.tier }"
      >
        <animateMotion
          :path="e.d"
          :dur="`${e.dur}s`"
          :begin="`${e.begin.toFixed(2)}s`"
          repeatCount="indefinite"
        />
      </circle>
    </g>

    <!-- nodes -->
    <g>
      <g
        v-for="n in layout.nodes"
        :key="n.id"
        class="bp__slot"
        :class="{ 'is-dim': hot !== null && !lit.has(n.id) }"
        :transform="`translate(${n.cx - nw / 2} ${n.cy - NH / 2})`"
        @pointerenter="hot = n.id"
        @pointerleave="hot = null"
      >
        <g
          class="bp__node"
          :class="{ 'is-lit': lit.has(n.id) }"
          :style="{ '--t': n.tier }"
        >
          <rect :width="nw" :height="NH" rx="9" />
          <text
            v-for="(line, li) in n.lines"
            :key="li"
            :class="li === 0 ? 'bp__main' : 'bp__sub'"
            :x="nw / 2"
            :y="n.lines.length === 1 ? NH / 2 + 4 : 20 + li * 15"
            text-anchor="middle"
          >
            {{ line }}
          </text>
        </g>
      </g>
    </g>
  </svg>
</template>

<style scoped>
.bp {
  display: block;
  width: 100%;
  height: auto;
  /* parent can cap the height with --bp-max; the drawing scales to fit */
  max-height: var(--bp-max, none);
  overflow: visible;
  font-family: var(--font-mono);
}

.bp__guide {
  stroke: rgba(32, 32, 32, 0.1);
  stroke-width: 1;
  stroke-dasharray: 2 5;
}
.bp__tier {
  fill: #8a8e95;
  font-size: 10px;
  letter-spacing: 0.06em;
  animation: bpFade 0.7s var(--ease-out) both;
  animation-delay: calc(var(--t) * 0.28s);
}

/* ---- links: draw in tier by tier ---- */
.bp__edge {
  fill: none;
  stroke: rgba(32, 32, 32, 0.22);
  stroke-width: 1.2;
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  animation: bpDraw 0.95s var(--ease-inout) both;
  animation-delay: calc(0.2s + var(--t) * 0.28s);
  transition:
    stroke 0.3s,
    stroke-width 0.3s,
    opacity 0.3s;
}
.bp__edge.is-hot {
  stroke: color-mix(in srgb, var(--accent) 80%, #000);
  stroke-width: 1.9;
}
.bp__edge.is-dim {
  opacity: 0.2;
}

/* ---- packets ---- */
.bp__pkt {
  fill: color-mix(in srgb, var(--accent) 85%, #000);
  filter: drop-shadow(0 0 3px color-mix(in srgb, var(--accent) 60%, transparent));
  opacity: 0;
  animation: bpFade 0.5s ease both;
  animation-delay: calc(1.1s + var(--t) * 0.28s);
  transition: opacity 0.3s;
}
.bp__pkt.is-dim {
  animation: none;
  opacity: 0.12;
}

/* ---- nodes ---- */
.bp__node {
  transform-box: fill-box;
  transform-origin: center;
  animation: bpNode 0.65s var(--ease-out) both;
  animation-delay: calc(var(--t) * 0.28s);
  cursor: default;
}
.bp__slot {
  transition: opacity 0.3s;
}
.bp__slot.is-dim {
  opacity: 0.35;
}
.bp__node rect {
  fill: #ffffff;
  stroke: rgba(32, 32, 32, 0.22);
  filter: drop-shadow(0 2px 4px rgba(20, 24, 40, 0.08));
  stroke-width: 1;
  transition:
    stroke 0.3s,
    fill 0.3s;
}
.bp__node.is-lit rect {
  stroke: color-mix(in srgb, var(--accent) 80%, #000);
  fill: color-mix(in srgb, var(--accent) 14%, #fff);
}
.bp__main {
  fill: #202020;
  font-size: 11.5px;
}
.bp__sub {
  fill: #5f6368;
  font-size: 10.5px;
}

@keyframes bpDraw {
  to {
    stroke-dashoffset: 0;
  }
}
@keyframes bpFade {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
@keyframes bpNode {
  from {
    opacity: 0;
    transform: scale(0.8);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .bp__pkt {
    display: none;
  }
}
</style>