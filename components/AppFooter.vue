<script setup lang="ts">
import { site } from '~/config/site'

/**
 * AppFooter — availability marquee, credits, local time, back to top.
 */
const time = ref('--:--:--')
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
})

onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
})

function toTop() {
  const nuxt = useNuxtApp()
  const lenis = (nuxt as any).$lenis
  if (lenis) lenis.scrollTo(0, { duration: 1.6 })
  else window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<template>
  <footer class="footer">
    <div class="footer__marquee">
      <MarqueeText
        :items="['AVAILABLE FOR FREELANCE', site.status.toUpperCase(), 'LET’S BUILD']"
        :speed="38"
        sep="✦"
      />
    </div>

    <div class="shell footer__bottom">
      <p class="footer__note code-copy">© {{ new Date().getFullYear() }} {{ site.name }} — {{ site.footerNote }}</p>

      <div class="footer__meta">
        <span class="footer__time">{{ site.location }} · {{ time }}</span>
        <button class="u-link footer__top" data-cursor="hover" @click="toTop">
          <span class="u-link__label">Back to top</span>
          <span class="u-link__arrow">↑</span>
        </button>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  position: relative;
  border-top: 1px solid var(--color-line);
  background: rgba(244, 244, 241, 0.8);
  backdrop-filter: blur(12px);
}

.footer__marquee {
  padding-block: clamp(28px, 5vh, 56px);
  border-bottom: 1px solid var(--color-line);
  --marquee-size: clamp(1.8rem, 4.4vw, 3.6rem);
}

.footer__bottom {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding-block: 26px;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  letter-spacing: 0.08em;
  color: var(--syn-comment);
}
@media (min-width: 860px) {
  .footer__bottom {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
}

.footer__note {
  max-width: 62ch;
}

.footer__meta {
  display: flex;
  align-items: center;
  gap: 22px;
  flex-wrap: wrap;
}

.footer__top {
  color: var(--syn-keyword);
}
</style>
