<script setup lang="ts">
import { site } from '~/config/site'

/**
 * AboutSection — "README terminal" on the left, stat tiles on the right
 * (each tile a different micro-interaction), pull-quote below.
 */
const stats = site.stats
</script>

<template>
  <section id="about" class="section about">
    <div class="shell">
      <header class="about__head">
        <p class="eyebrow">
          <ScrambleText text="01 — about" :duration="650" />
        </p>
        <h2 class="font-display text-h2" v-reveal>
          <ScrambleText text="Readme.md" :duration="900" :delay="120" />
        </h2>
      </header>

      <div class="about__grid">
        <!-- Code-inspired text only: no editor or terminal frame. -->
        <div class="about__code" v-reveal="{ variant: 'left' }" aria-label="Professional profile">
          <p class="about__code-line">
            <span class="syn-keyword">const</span> <span class="syn-variable">profile</span>
            <span class="syn-operator">=</span> <span class="syn-punctuation">{</span>
          </p>
          <p class="about__code-line about__code-indent">
            <span class="syn-property">name</span><span class="syn-punctuation">:</span>
            <span class="syn-string">'{{ site.name }}'</span><span class="syn-punctuation">,</span>
          </p>
          <p class="about__code-line about__code-indent">
            <span class="syn-property">role</span><span class="syn-punctuation">:</span>
            <span class="syn-string">'{{ site.role }}'</span><span class="syn-punctuation">,</span>
          </p>
          <p class="about__code-line about__code-indent">
            <span class="syn-property">summary</span><span class="syn-punctuation">:</span>
            <span class="syn-string">'{{ site.aboutLines[0].text }}'</span><span class="syn-punctuation">,</span>
          </p>
          <p class="about__code-line about__code-indent">
            <span class="syn-property">focus</span><span class="syn-punctuation">:</span>
            <span class="syn-string">'Enterprise CRM, healthcare HRMS, and end-to-end product delivery'</span>
          </p>
          <p class="about__code-line"><span class="syn-punctuation">}</span><span class="syn-operator">;</span></p>
          <p class="about__code-comment">// From requirement analysis to deployment and production support.</p>
        </div>

        <div class="about__stats">
          <div
            v-for="(stat, i) in stats"
            :key="stat.label"
            class="stat"
            :class="`stat--${i}`"
            v-reveal="{ variant: 'scale', delay: i * 110 }"
            data-cursor="hover"
          >
            <div class="stat__value font-display">
              <CountUp :value="stat.value" :suffix="stat.suffix" />
            </div>
            <div class="stat__label">{{ stat.label }}</div>
          </div>
        </div>
      </div>
      <!-- pull quote -->
      <blockquote class="about__quote frame" v-reveal="{ variant: 'clip' }">
        <p class="font-display about__quote-text code-copy">
          “<ScrambleText :text="site.aboutQuote" :duration="1400" :threshold="0.35" />”
        </p>
      </blockquote>
    </div>
  </section>
</template>

<style scoped>
.about__head {
  display: flex;
  flex-direction: column;
  gap: 18px;
  margin-bottom: clamp(38px, 7vh, 80px);
}

.about__grid {
  display: grid;
  gap: clamp(22px, 3vw, 40px);
}
@media (min-width: 1024px) {
  .about__grid {
    grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
    align-items: stretch;
  }
}

.about__code {
  min-width: 0;
  align-self: center;
  padding: clamp(8px, 1.4vw, 18px) 0;
  font-family: var(--font-mono);
  font-size: clamp(.84rem, 1.1vw, 1rem);
  line-height: 1.95;
  overflow-wrap: anywhere;
}
.about__code-line { margin: 0; }
.about__code-indent { padding-left: 2rem; }
.about__code-comment { margin: 1.2em 0 0; color: var(--syn-comment); font-size: .88em; }
.syn-keyword { color: var(--syn-keyword); }
.syn-variable { color: var(--syn-variable); }
.syn-property { color: var(--syn-function); }
.syn-string { color: var(--syn-string); }
.syn-punctuation { color: var(--syn-comment); }
.syn-operator { color: var(--syn-keyword); padding: 0 .25em; }

/* stat tiles — 4 different hover behaviors */
.about__stats {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}
.stat {
  position: relative;
  border: 1px solid var(--color-line);
  border-radius: 12px;
  padding: clamp(18px, 2.2vw, 28px);
  background: rgba(255, 255, 255, 0.72);
  backdrop-filter: blur(10px);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 1.2em;
  min-height: 150px;
  transition:
    transform 0.5s var(--ease-out),
    border-color 0.5s;
}
.stat:hover {
  transform: translateY(-5px);
  border-color: rgba(4, 81, 165, 0.45);
}

.stat__value {
  font-size: clamp(2.6rem, 5vw, 4.2rem);
  line-height: 0.9;
  color: var(--syn-number);
}
.stat__label {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--syn-comment);
}

/* tile 0: glow sweep */
.stat--0::after {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(120px 120px at 20% 120%, rgba(175, 0, 219, 0.1), transparent 70%);
  opacity: 0;
  transition: opacity 0.5s;
}
.stat--0:hover::after {
  opacity: 1;
}

/* tile 1: conic border spin */
.stat--1 {
  --spin: 0deg;
}
.stat--1::before {
  content: '';
  position: absolute;
  inset: -1px;
  border-radius: 13px;
  padding: 1px;
  background: conic-gradient(from var(--spin), transparent 72%, var(--color-accent-2) 86%, transparent 100%);
  -webkit-mask:
    linear-gradient(#fff 0 0) content-box,
    linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  opacity: 0;
  transition: opacity 0.45s;
  animation: spin 2.6s linear infinite;
}
.stat--1:hover::before {
  opacity: 1;
}
@keyframes spin {
  to {
    --spin: 360deg;
  }
}
@property --spin {
  syntax: '<angle>';
  inherits: false;
  initial-value: 0deg;
}

/* tile 2: fill sweep */
.stat--2 {
  isolation: isolate;
}
.stat--2::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  background: var(--color-accent);
  transform: translateY(101%);
  transition: transform 0.55s var(--ease-out);
}
.stat--2:hover::after {
  transform: translateY(0);
}
.stat--2:hover {
  color: var(--color-void);
}
.stat--2:hover .stat__label {
  color: rgba(244, 244, 241, 0.8);
}

/* tile 3: jitter/scanline on hover */
.stat--3:hover .stat__value {
  animation: jitter 0.32s steps(2) infinite;
}
@keyframes jitter {
  0% {
    transform: translate(0, 0);
  }
  25% {
    transform: translate(-1.5px, 1px);
  }
  50% {
    transform: translate(1.5px, -1px);
  }
  75% {
    transform: translate(-1px, -1.5px);
  }
  100% {
    transform: translate(0, 0);
  }
}

/* pull quote */
.about__quote {
  margin: clamp(40px, 7vh, 88px) auto 0;
  padding: clamp(28px, 5vw, 64px);
  max-width: 1060px;
  text-align: center;
}
.about__quote-text {
  font-size: clamp(1.55rem, 3.4vw, 2.9rem);
  line-height: 1.28;
  font-style: italic;
  color: var(--syn-variable);
}
</style>
