<script setup lang="ts">
import { site } from '~/config/site'

/**
 * AppNav — minimal fixed header. Hidden until the loader is done.
 * Links scroll smoothly through Lenis. Fullscreen overlay menu on mobile.
 */
const ready = ref(false)
const menuOpen = ref(false)

onMounted(() => {
  const unlock = () => {
    ready.value = true
    // subtle entrance
    requestAnimationFrame(() => navEl.value?.classList.add('is-in'))
  }
  if (!document.documentElement.classList.contains('is-loading')) unlock()
  else window.addEventListener('site:ready', unlock, { once: true })
})

const navEl = ref<HTMLElement | null>(null)

function goTo(href: string) {
  menuOpen.value = false
  const nuxt = useNuxtApp()
  const lenis = (nuxt as any).$lenis
  if (lenis) {
    lenis.scrollTo(href, { offset: -72, duration: 1.4 })
  } else {
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' })
  }
}

watch(menuOpen, (open) => {
  const nuxt = useNuxtApp()
  const lenis = (nuxt as any).$lenis
  if (open) lenis?.stop()
  else lenis?.start()
})
</script>

<template>
  <header v-if="ready" ref="navEl" class="nav">
    <div class="nav__inner">
      <a class="nav__mark" href="#main" aria-label="Back to top" @click.prevent="goTo('#main')">
        <span class="nav__mark-code">&lt;/&gt;</span>
        <span class="nav__mark-name">{{ site.handle }}</span>
        <span class="caret nav__mark-caret" />
      </a>

      <nav class="nav__links" aria-label="Main navigation">
        <button
          v-for="item in site.nav"
          :key="item.href"
          class="nav__link"
          data-cursor="hover"
          @click="goTo(item.href)"
        >
          <span class="nav__link-label">{{ item.label }}</span>
        </button>
      </nav>

      <button class="nav__cta chip" data-cursor="hover" @click="goTo('#contact')">
        <span class="dot-live" />
        Say hello
      </button>

      <button
        class="nav__burger"
        :aria-expanded="menuOpen"
        aria-label="Toggle menu"
        data-cursor="hover"
        @click="menuOpen = !menuOpen"
      >
        <span :class="{ 'is-open': menuOpen }" />
        <span :class="{ 'is-open': menuOpen }" />
      </button>
    </div>

    <!-- mobile overlay -->
    <div class="nav__overlay" :class="{ 'is-open': menuOpen }">
      <nav class="nav__overlay-links" aria-label="Mobile navigation">
        <button
          v-for="(item, i) in site.nav"
          :key="item.href"
          class="nav__overlay-link"
          :style="{ transitionDelay: `${80 + i * 55}ms` }"
          @click="goTo(item.href)"
        >
          <span class="nav__overlay-index">0{{ i + 1 }}</span>
          <span class="font-display">{{ item.label }}</span>
        </button>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.nav {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 900;
  background: rgba(233, 233, 231, 0.58);
  backdrop-filter: blur(20px) saturate(1.4);
  -webkit-backdrop-filter: blur(20px) saturate(1.4);
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
  opacity: 0;
  transform: translateY(-14px);
  transition:
    opacity 0.8s var(--ease-out),
    transform 0.8s var(--ease-out);
}
.nav.is-in {
  opacity: 1;
  transform: none;
}

.nav__inner {
  display: flex;
  align-items: center;
  gap: clamp(16px, 3vw, 40px);
  padding: 18px var(--grid-margin);
  max-width: 1560px;
  margin-inline: auto;
}

.nav__mark {
  display: inline-flex;
  align-items: baseline;
  gap: 0.6em;
  font-family: var(--font-mono);
  font-size: 0.82rem;
  letter-spacing: 0.08em;
}
.nav__mark-code {
  color: var(--syn-function);
}
.nav__mark-name {
  color: var(--syn-comment);
  text-transform: uppercase;
}
.nav__mark-caret {
  width: 0.5em;
  height: 0.95em;
}

.nav__links {
  display: none;
  gap: clamp(14px, 2vw, 30px);
  margin-left: auto;
}
@media (min-width: 860px) {
  .nav__links {
    display: flex;
  }
}

.nav__link {
  position: relative;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  letter-spacing: 0.13em;
  text-transform: uppercase;
  color: var(--syn-comment);
  transition: color 0.35s;
  padding: 0.4em 0;
}
.nav__link-label {
  position: relative;
}
.nav__link-label::after {
  content: '';
  position: absolute;
  left: 0;
  bottom: -0.35em;
  width: 100%;
  height: 1px;
  background: var(--syn-keyword);
  transform: scaleX(0);
  transform-origin: right;
  transition: transform 0.45s var(--ease-out);
}
.nav__link:hover {
  color: var(--syn-keyword);
}
.nav__link:hover .nav__link-label::after {
  transform: scaleX(1);
  transform-origin: left;
}

.nav__cta {
  display: none;
  margin-left: 8px;
  color: var(--color-ink);
  transition:
    border-color 0.35s,
    background 0.35s;
}
.nav__cta:hover {
  border-color: var(--color-accent);
  background: rgba(4, 81, 165, 0.08);
}
@media (min-width: 860px) {
  .nav__cta {
    display: inline-flex;
  }
}

.nav__burger {
  display: inline-flex;
  flex-direction: column;
  justify-content: center;
  gap: 6px;
  width: 40px;
  height: 40px;
  margin-left: auto;
  align-items: center;
}
.nav__burger span {
  display: block;
  width: 22px;
  height: 1.5px;
  background: var(--color-ink);
  transition: transform 0.4s var(--ease-out);
}
.nav__burger span.is-open:first-child {
  transform: translateY(3.75px) rotate(45deg);
}
.nav__burger span.is-open:last-child {
  transform: translateY(-3.75px) rotate(-45deg);
}
@media (min-width: 860px) {
  .nav__burger {
    display: none;
  }
}

.nav__overlay {
  position: fixed;
  inset: 0;
  z-index: -1;
  background: rgba(244, 244, 241, 0.97);
  backdrop-filter: blur(18px);
  display: flex;
  align-items: center;
  padding-inline: var(--grid-margin);
  opacity: 0;
  visibility: hidden;
  transition:
    opacity 0.5s ease,
    visibility 0.5s;
}
.nav__overlay.is-open {
  opacity: 1;
  visibility: visible;
}

.nav__overlay-links {
  display: flex;
  flex-direction: column;
  gap: 1.1em;
  width: 100%;
}
.nav__overlay-link {
  display: flex;
  align-items: baseline;
  gap: 1em;
  font-size: clamp(2.2rem, 9vw, 3.6rem);
  line-height: 1;
  color: var(--color-ink);
  opacity: 0;
  transform: translateY(22px);
  transition:
    opacity 0.55s var(--ease-out),
    transform 0.55s var(--ease-out);
}
.nav__overlay.is-open .nav__overlay-link {
  opacity: 1;
  transform: none;
}
.nav__overlay-index {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--color-accent);
  letter-spacing: 0.12em;
}
</style>
