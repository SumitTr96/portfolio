<script setup lang="ts">
/**
 * MarqueeText — seamless CSS marquee (content duplicated twice,
 * translated -50%). Pauses on hover. Zero JS after mount.
 */
withDefaults(
  defineProps<{
    items: string[]
    speed?: number
    reverse?: boolean
    sep?: string
  }>(),
  {
    speed: 42,
    reverse: false,
    sep: '✦',
  },
)
</script>

<template>
  <div class="marquee" :class="{ 'marquee--reverse': reverse }" :style="{ '--dur': `${speed}s` }">
    <div class="marquee__track">
      <div v-for="g in 2" :key="g" class="marquee__group" :aria-hidden="g === 2">
        <template v-for="(item, i) in items" :key="i">
          <span class="marquee__item">{{ item }}</span>
          <span class="marquee__sep">{{ sep }}</span>
        </template>
      </div>
    </div>
  </div>
</template>
