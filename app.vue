<script setup lang="ts">
import { site } from '~/config/site'
</script>

<template>
  <div class="site">
    <WebglBackground />
    <AppLoader />
    <AppCursor />
    <ScrollProgress />
    <AppNav />

    <main id="main">
      <HeroSection />
      <AboutSection />
      <StackSection />
      <ProjectsSection />
      <JourneySection />
      <ContactSection />
    </main>

    <AppFooter />
    <div class="fx-overlay" aria-hidden="true" />
  </div>
</template>

<script lang="ts">
export default {
  name: 'App',
}
</script>

<style scoped>
.site {
  position: relative;
  isolation: isolate;
}
</style>