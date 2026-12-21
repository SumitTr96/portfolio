<script setup lang="ts">
import { site } from '~/config/site'

/**
 * HeroSection — status bar, giant scramble headline, chips, scroll cue.
 * Content parallaxes up slightly as you scroll away (scrub).
 */
const time = ref('--:--:--')
const heroEl = ref<HTMLElement | null>(null)
let timer: ReturnType<typeof setInterval> | null = null

onMounted(() => {
  const update = () => {
    time.value = new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(new Date())
  }
  update()
  timer = setInterval(update, 1000)

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(
    ([{ gsap }, { ScrollTrigger }]) => {
      gsap.registerPlugin(ScrollTrigger)
      const el = heroEl.value
      if (!el) return
      gsap.to(el.querySelector('.hero__content'), {
        y: -70,
        opacity: 0.05,
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: 'bottom 20%',
          scrub: 0.5,
        },
      })
    },
  )
})

onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
})

function scrollToWork() {
  const lenis = (useNuxtApp() as any).$lenis
  if (lenis) lenis.scrollTo('#about', { offset: -72, duration: 1.4 })
  else document.querySelector('#about')?.scrollIntoView({ behavior: 'smooth' })
}
</script>

<template>
  <section ref="heroEl" class="hero section--min">
    <div class="shell hero__inner">
      <!-- status row -->
      <div class="hero__status">
        <span class="chip">
          <span class="dot-live" />
          {{ site.status }}
        </span>
        <span class="hero__clock">{{ site.location }} · {{ time }}</span>
      </div>

      <!-- headline -->
      <div class="hero__content">
        <div class="hero__copy">
        <p class="eyebrow hero__eyebrow">
          <ScrambleText text="// portfolio v2.7" trigger="load" :duration="700" />
        </p>

        <h1 class="hero__title font-display text-hero">
          <span v-for="(line, i) in site.heroLines" :key="line" class="hero__line">
            <ScrambleText
              :text="line"
              trigger="load"
              :duration="950"
              :delay="150 + i * 320"
            />
          </span>
          <span class="hero__line hero__kicker">
            <ScrambleText
              :text="site.heroKicker"
              trigger="load"
              :duration="900"
              :delay="820"
            />
          </span>
        </h1>

        <div class="hero__row">
          <p class="hero__desc text-lead code-copy" v-reveal="{ variant: 'fade', delay: 1150 }">
            {{ site.heroDesc }}
          </p>

          <ul class="hero__chips" v-reveal="{ variant: 'right', delay: 1300 }">
            <li v-for="chip in site.heroChips" :key="chip" class="chip">{{ chip }}</li>
          </ul>
        </div>
        </div>
        <div class="hero__portrait" aria-label="Portrait of Sumit Tiwary">
          <img src="/images/sumit-cutout.png" alt="Sumit Tiwary" fetchpriority="high">
        </div>
      </div>

      <!-- bottom row -->
      <div class="hero__bottom">
        <button class="hero__scroll" data-cursor="hover" @click="scrollToWork">
          <span class="hero__scroll-line" />
          <span class="hero__scroll-label">scroll to explore</span>
        </button>

        <ul class="hero__socials">
          <li v-for="s in site.socials" :key="s.url">
            <a class="u-link" :href="s.url" target="_blank" rel="noopener" data-cursor="hover">
              <span class="u-link__label">{{ s.label }}</span>
              <span class="u-link__arrow">↗</span>
            </a>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  padding-block: clamp(96px, 14vh, 150px) clamp(36px, 6vh, 64px);
}

.hero__inner {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: clamp(36px, 7vh, 80px);
  flex: 1;
  min-height: calc(100svh - clamp(132px, 20vh, 214px));
}

.hero__status {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}
.hero__clock {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  letter-spacing: 0.12em;
  color: #5c626b;
  text-transform: uppercase;
}

.hero__eyebrow.eyebrow {
  color: #5c626b;
}
.hero__eyebrow.eyebrow::before {
  background: #0f766e;
}
.hero__status .chip {
  color: #5c626b;
}

.hero__title {
  display: flex;
  flex-direction: column;
}
.hero__line {
  display: block;
}
.hero__line:nth-child(2) {
  padding-left: clamp(28px, 9vw, 170px);
}
.hero__kicker {
  font-size: clamp(1.45rem, 3.6vw, 3.1rem);
  font-style: italic;
  color: #0f766e;
  padding-left: clamp(28px, 9vw, 170px);
  margin-top: 0.35em;
}

.hero__row {
  display: flex;
  flex-direction: column;
  gap: clamp(20px, 3.4vh, 36px);
  margin-top: clamp(28px, 5vh, 56px);
}
@media (min-width: 960px) {
  .hero__row {
    flex-direction: row;
    align-items: flex-end;
    justify-content: space-between;
  }
}

.hero__desc {
  max-width: 46ch;
  color: #5c626b;
}

.hero__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.hero__bottom {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
}

.hero__scroll {
  display: inline-flex;
  align-items: center;
  gap: 12px;
}
.hero__scroll-line {
  position: relative;
  width: 1px;
  height: 44px;
  background: var(--color-line);
  overflow: hidden;
}
.hero__scroll-line::after {
  content: '';
  position: absolute;
  left: 0;
  top: -100%;
  width: 100%;
  height: 100%;
  background: var(--color-accent);
  animation: scrollcue 1.8s var(--ease-inout) infinite;
}
@keyframes scrollcue {
  0% {
    top: -100%;
  }
  55% {
    top: 100%;
  }
  100% {
    top: 100%;
  }
}
.hero__scroll-label {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  color: #5c626b;
}

.hero__socials {
  display: flex;
  gap: clamp(14px, 2vw, 28px);
  flex-wrap: wrap;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #16181d;
}
</style>

<style scoped>
.hero__content {
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(260px, 0.75fr);
  align-items: center;
  gap: clamp(24px, 5vw, 80px);
}
.hero__copy { min-width: 0; }
.hero__portrait {
  align-self: end;
  display: flex;
  justify-content: center;
  max-height: min(68vh, 720px);
  overflow: hidden;
}
.hero__portrait img {
  display: block;
  width: min(100%, 560px);
  max-height: min(68vh, 720px);
  object-fit: contain;
  object-position: bottom center;
  filter: grayscale(100%);
}
@media (max-width: 900px) {
  .hero__content { grid-template-columns: 1fr; }
  .hero__portrait { grid-row: 1; max-height: 38vh; justify-content: flex-end; }
  .hero__portrait img { width: min(62%, 340px); max-height: 38vh; }
}
@media (prefers-reduced-motion: reduce) {
  .hero__scroll-line::after { animation: none; }
}
</style>