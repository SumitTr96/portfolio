/**
 * v-reveal — adds `.reveal` (+ optional variant class / --d delay) and
 * toggles `.is-inview` the first time the element scrolls into view.
 *
 * Usage:
 *   v-reveal                       → default up-fade
 *   v-reveal="'clip'"              → variant shorthand
 *   v-reveal="120"                 → delay shorthand (ms)
 *   v-reveal="{ variant: 'left', delay: 120, threshold: 0.2 }"
 */
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.directive('reveal', {
    mounted(el: HTMLElement, binding: unknown) {
      const value = binding as
        | string
        | number
        | { variant?: string; delay?: number; threshold?: number; rootMargin?: string }
        | undefined

      const opts =
        typeof value === 'object' && value !== null
          ? value
          : {}
      const variant = typeof value === 'string' ? value : opts.variant
      const delay = typeof value === 'number' ? value : opts.delay

      el.classList.add('reveal')
      if (variant) el.classList.add(`reveal--${variant}`)
      if (typeof delay === 'number') el.style.setProperty('--d', `${delay}ms`)

      // reduced motion: skip straight to the visible state
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        el.classList.add('is-inview')
        return
      }

      const io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-inview')
              io.unobserve(entry.target)
            }
          }
        },
        {
          threshold: opts.threshold ?? 0.12,
          rootMargin: opts.rootMargin ?? '0px 0px -6% 0px',
        },
      )
      io.observe(el)
    },
  })
})
