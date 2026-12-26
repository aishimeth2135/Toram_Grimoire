<script lang="ts" setup>
import type { VNodeChild } from 'vue'

import PaperCorner from '@/components/ui/paper-corner.vue'

interface Slots {
  default(): VNodeChild
}

defineSlots<Slots>()
</script>

<template>
  <section class="home-note paper-surface @container relative min-w-0">
    <PaperCorner
      v-for="side in ['left', 'right']"
      :key="side"
      class="top-2 w-8.75 opacity-86 @min-[27.0625rem]:w-11.75"
      :class="side === 'left' ? 'left-2.25' : 'right-2.25 -scale-x-100'"
    />
    <slot />
  </section>
</template>

<style scoped>
.home-note {
  --home-rule: var(--app-rule);
  border-color: var(--app-rule);

  @supports (color: color-mix(in srgb, red, blue)) {
    --home-rule: color-mix(in srgb, var(--app-rule) 72%, transparent);
    border-color: color-mix(in srgb, var(--app-paper) 32%, var(--app-rule));
    background-image: linear-gradient(
      128deg,
      color-mix(in srgb, var(--home-note-tint) 60%, transparent),
      transparent 30% 72%,
      color-mix(in srgb, var(--home-note-tint) 55%, transparent)
    );
  }

  &::before {
    position: absolute;
    mask-image: linear-gradient(black, rgb(0 0 0 / 60%) 70%, black);
    inset: 0.3125rem;
    border: 1px solid var(--home-rule);
    border-radius: 0.625rem;
    pointer-events: none;
    content: '';
  }
}
</style>
