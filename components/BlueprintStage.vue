<script setup lang="ts">
import type { BlueprintTier, Project, ProjectShot, Stat } from '~/config/site'
import BlueprintDiagram from '~/components/BlueprintDiagram.vue'
import ProjectGallery from '~/components/ProjectGallery.vue'

/**
 * BlueprintStage — one project "scene": the architecture diagram, the numbers
 * that matter, and the stack. If the project has screenshots, the viewer can
 * flip between the blueprint and a gallery of them (ProjectGallery).
 */
const props = withDefaults(defineProps<{ project: Project; vertical?: boolean }>(), {
  vertical: false,
})

const accent = computed(() => props.project.accent ?? props.project.gradient[0])

/** fall back to the stack list if a project has no hand-written blueprint */
const tiers = computed<BlueprintTier[]>(() => {
  if (props.project.tiers?.length) return props.project.tiers
  const out: BlueprintTier[] = []
  const stack = props.project.stack.slice(0, 6)
  for (let i = 0; i < stack.length; i += 2) {
    out.push({ name: `layer ${out.length + 1}`, nodes: stack.slice(i, i + 2) })
  }
  return out
})

const metrics = computed<Stat[]>(() =>
  props.project.metrics?.length
    ? props.project.metrics
    : [{ value: props.project.stack.length, suffix: '', label: 'technologies' }],
)

/** `images` wins; a legacy single `image` string still works */
const shots = computed<ProjectShot[]>(() => {
  if (props.project.images?.length) return props.project.images
  return props.project.image ? [{ src: props.project.image }] : []
})

const view = ref<'blueprint' | 'shots'>('blueprint')
const showShots = computed(() => view.value === 'shots' && shots.value.length > 0)
</script>

<template>
  <div
    class="scene"
    :style="{ '--accent': accent, '--accent-ink': `color-mix(in srgb, ${accent} 62%, #06232a)`, '--g1': project.gradient[0], '--g2': project.gradient[1] }"
  >
    <div class="scene__view" :class="{ 'is-shots': showShots }">
      <BlueprintDiagram
        v-if="!showShots"
        :tiers="tiers"
        :vertical="vertical"
        :accent="accent"
      />
      <ProjectGallery v-else :shots="shots" :title="project.title" />
    </div>

    <div class="scene__foot">
      <dl v-show="!showShots" class="facts">
        <div v-for="(m, i) in metrics" :key="m.label" class="fact" :style="{ '--i': i }">
          <dt class="fact__value font-display"><CountUp :value="m.value" :suffix="m.suffix" /></dt>
          <dd class="fact__label">{{ m.label }}</dd>
        </div>
      </dl>

      <ul v-show="!showShots" class="chips" aria-label="Tech stack">
        <li v-for="(t, i) in project.stack" :key="t" class="chip-tech" :style="{ '--i': i }">{{ t }}</li>
      </ul>

      <div v-if="shots.length" class="seg" role="group" aria-label="Preview type">
        <button
          type="button"
          class="seg__btn seg__btn--blueprint"
          :aria-pressed="view === 'blueprint'"
          @click="view = 'blueprint'"
        >
          <span class="seg__icon" aria-hidden="true">◇</span> Blueprint
        </button>
        <button
          type="button"
          class="seg__btn seg__btn--shots"
          :aria-pressed="view === 'shots'"
          @click="view = 'shots'"
        >
          <span class="seg__icon" aria-hidden="true">▣</span> Screens
          <span class="seg__n">{{ shots.length }}</span>
        </button>
        <span
          :key="view"
          class="seg__hint"
          :class="view === 'blueprint' ? 'is-after' : 'is-mid'"
          :style="{ '--c': view === 'blueprint' ? '#e11d74' : '#d97706' }"
          aria-hidden="true"
        >
          <i class="seg__ping" />
          Click me
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.scene {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: clamp(14px, 2.4vh, 26px);
  padding: clamp(16px, 2.4vw, 30px);
  padding-top: clamp(10px, 1.6vw, 18px);
}

.scene__view {
  min-height: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.scene__foot {
  display: grid;
  gap: 16px;
}

.facts {
  display: flex;
  flex-wrap: wrap;
  margin: 0;
  border-top: 1px solid var(--color-line);
}
.fact {
  flex: 1 1 0;
  min-width: 96px;
  padding: 14px 18px 0 0;
  margin-right: 18px;
  border-right: 1px solid var(--color-line);
  animation: factIn 0.7s var(--ease-out) both;
  animation-delay: calc(0.7s + var(--i) * 0.12s);
}
.fact:last-child {
  border-right: 0;
  margin-right: 0;
}
.fact__value {
  margin: 0;
  font-size: clamp(2rem, 3.4vw, 2.9rem);
  line-height: 1;
  color: var(--accent-ink);
  font-variant-numeric: tabular-nums;
}
.fact__label {
  margin: 6px 0 0;
  font-family: var(--font-mono);
  font-size: 0.7rem;
  letter-spacing: 0.02em;
  color: var(--color-muted);
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.chip-tech {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  color: #3a3d42;
  background: #fff;
  border: 1px solid var(--color-line);
  border-radius: 99px;
  padding: 0.3em 0.85em;
  animation: factIn 0.6s var(--ease-out) both;
  animation-delay: calc(1s + var(--i) * 0.06s);
}

.scene__view.is-shots {
  /* let the carousel use the full width of the section */
  margin: calc(-1 * clamp(10px, 1.6vw, 18px)) calc(-1 * clamp(16px, 2.4vw, 30px)) 0;
  align-items: stretch;
}
.scene__view.is-shots :deep(.gal__view) {
  border-radius: 0;
  border-left: 0;
  border-right: 0;
}

/* ---------- view switcher ---------- */
.seg {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  justify-self: start;
}
.seg__btn {
  --c: #d97706;
  --c-text: #b45309;
  --c-ink: #ffffff;
  order: 1;
  display: inline-flex;
  align-items: center;
  gap: 0.5em;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.05em;
  padding: 0.5em 1.1em;
  border-radius: 99px;
  border: 1.5px solid var(--c);
  background: color-mix(in srgb, var(--c) 10%, #fff);
  color: var(--c-text);
  cursor: pointer;
  transition:
    transform 0.25s var(--ease-out),
    background 0.3s,
    color 0.3s,
    box-shadow 0.3s;
}
/* two entirely different colours, neither is the stage's teal */
.seg__btn--blueprint {
  --c: #d97706; /* amber */
  --c-text: #b45309;
}
.seg__btn--shots {
  --c: #e11d74; /* pink */
  --c-text: #be185d;
  order: 3;
}
/* only the view you are NOT on blinks */
.seg__btn:not([aria-pressed='true']) {
  animation: segBlink 1.6s ease-in-out infinite;
}
.seg__btn:hover {
  transform: translateY(-1px);
  background: var(--c);
  color: var(--c-ink);
  animation: none;
}
.seg__btn[aria-pressed='true'] {
  background: var(--c);
  color: var(--c-ink);
  box-shadow: 0 4px 14px -6px var(--c);
}
.seg__btn:focus-visible {
  outline: 2px solid var(--color-ink);
  outline-offset: 2px;
}
.seg__icon {
  font-size: 1em;
  line-height: 1;
}
.seg__n {
  padding: 0 0.5em;
  border-radius: 99px;
  background: rgba(0, 0, 0, 0.14);
  font-size: 0.9em;
  font-variant-numeric: tabular-nums;
}
.seg__btn:not([aria-pressed='true']) .seg__n {
  background: color-mix(in srgb, var(--c) 18%, transparent);
}

/* "click me" — slim dark tag with a soft shimmer, a live ping and a caret */
.seg__hint {
  --c: #e11d74;
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 0.65em;
  margin-left: 6px;
  padding: 0.42em 0.95em 0.42em 0.8em;
  border-radius: 7px;
  font-family: var(--font-mono);
  font-size: 0.64rem;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #f4f4f2;
  background:
    linear-gradient(100deg, transparent 35%, rgba(255, 255, 255, 0.22) 50%, transparent 65%) 0 0 / 250% 100% no-repeat,
    #202020;
  box-shadow: 0 6px 16px -8px rgba(0, 0, 0, 0.5);
  animation:
    hintIn 0.6s var(--ease-out) both,
    hintFloat 2.6s ease-in-out 0.6s infinite,
    hintShimmer 3.2s ease-in-out 0.9s infinite;
}
.seg__hint.is-after {
  order: 4;
}
.seg__hint.is-mid {
  order: 2;
}
/* caret pointing back at the button it refers to */
.seg__hint::before {
  content: '';
  position: absolute;
  left: -4px;
  top: 50%;
  width: 8px;
  height: 8px;
  margin-top: -4px;
  background: #202020;
  transform: rotate(45deg);
  border-radius: 1px;
}
.seg__ping {
  position: relative;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--c);
}
.seg__ping::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: var(--c);
  animation: ping 1.8s cubic-bezier(0, 0, 0.2, 1) infinite;
}

@keyframes segBlink {
  0%,
  100% {
    opacity: 1;
    box-shadow: 0 0 0 0 color-mix(in srgb, var(--c) 45%, transparent);
  }
  50% {
    opacity: 0.6;
    box-shadow: 0 0 0 5px color-mix(in srgb, var(--c) 0%, transparent);
  }
}
@keyframes hintIn {
  from {
    opacity: 0;
    transform: translateX(-10px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}
@keyframes hintFloat {
  0%,
  100% {
    translate: 0 0;
  }
  50% {
    translate: -3px 0;
  }
}
@keyframes hintShimmer {
  0% {
    background-position: 140% 0, 0 0;
  }
  60%,
  100% {
    background-position: -40% 0, 0 0;
  }
}
@keyframes ping {
  0% {
    transform: scale(1);
    opacity: 0.7;
  }
  80%,
  100% {
    transform: scale(3.2);
    opacity: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .seg__btn,
  .seg__hint,
  .seg__ping::after {
    animation: none;
  }
}

@keyframes factIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}
</style>