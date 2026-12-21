import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

/**
 * Smooth scrolling (Lenis) synced with GSAP's ticker + ScrollTrigger.
 * Runs on the client only.
 */
export default defineNuxtPlugin(() => {
  gsap.registerPlugin(ScrollTrigger)

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const lenis = new Lenis({
    lerp: reduce ? 1 : 0.11,
    smoothWheel: !reduce,
    syncTouch: false,
  })

  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((time: number) => lenis.raf(time * 1000))
  gsap.ticker.lagSmoothing(0)

  // hold scrolling until the loader finishes
  if (document.documentElement.classList.contains('is-loading')) {
    lenis.stop()
    window.addEventListener(
      'site:ready',
      () => {
        lenis.start()
        ScrollTrigger.refresh()
      },
      { once: true },
    )
  }

  return { provide: { lenis } }
})
