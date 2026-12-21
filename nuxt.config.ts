import tailwindcss from '@tailwindcss/vite'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },

  css: ['~/assets/css/main.css'],

  vite: {
    plugins: [tailwindcss()],
    optimizeDeps: {
      include: ['three', 'gsap', 'lenis'],
    },
  },

  app: {
    head: {
      htmlAttrs: { lang: 'en', class: 'is-loading' },
      title: 'Sumit Tiwary — Full Stack Software Engineer | Django, Next.js, React',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        {
          name: 'description',
          content:
            'Portfolio of Sumit Tiwary — full stack software engineer. CRM, healthcare/EMR and multi-tenant CMS platforms built with Django, Next.js, React and TypeScript.',
        },
        { name: 'theme-color', content: '#e9e9e7' },
        { property: 'og:type', content: 'website' },
        { property: 'og:title', content: 'Sumit Tiwary — Full Stack Software Engineer' },
        {
          property: 'og:description',
          content: 'CRM, healthcare/EMR and multi-tenant CMS platforms built with Django, Next.js, React and TypeScript.',
        },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: 'anonymous' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Sometype+Mono:wght@400;500;700&family=Space+Grotesk:wght@300..700&display=swap',
        },
      ],
    },
  },
})
