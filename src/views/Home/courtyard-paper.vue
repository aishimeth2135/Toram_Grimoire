<script lang="ts" setup>
import type { VNodeChild } from 'vue'

interface Slots {
  default(): VNodeChild
}

defineSlots<Slots>()
</script>

<template>
  <section class="home-note sim-paper @container relative min-w-0">
    <svg
      v-for="side in ['left', 'right']"
      :key="side"
      class="pointer-events-none absolute top-2 w-[35px] text-(--sim-gold) opacity-86 @min-[433px]:w-[47px]"
      :class="side === 'left' ? 'left-[9px]' : 'right-[9px] -scale-x-100'"
      viewBox="0 0 50 32"
      fill="currentColor"
    >
      <path
        d="M3 30Q5 8 43 4M9 18Q12 6 28 4"
        stroke="currentColor"
        stroke-width=".85"
        stroke-linecap="round"
        fill="none"
      />
      <path d="M9 18Q6 8 17 5Q16 13 9 18M14 16Q21 8 31 12Q21 17 14 16" />
      <path d="M6 0Q7 5 12 6Q7 7 6 12Q5 7 0 6Q5 5 6 0" />
      <circle cx="35" cy="9" r="1.35" />
      <circle cx="46" cy="4" r="1" />
    </svg>
    <slot />
  </section>
</template>

<style scoped>
.home-note {
  --home-rule: color-mix(in srgb, var(--sim-rule) 72%, transparent);
  border-color: color-mix(in srgb, var(--sim-paper) 32%, var(--sim-rule));
  background-image: linear-gradient(
    128deg,
    color-mix(in srgb, var(--home-note-tint) 60%, transparent),
    transparent 30% 72%,
    color-mix(in srgb, var(--home-note-tint) 55%, transparent)
  );

  &::before {
    position: absolute;
    mask-image: linear-gradient(black, rgb(0 0 0 / 60%) 70%, black);
    inset: 5px;
    border: 1px solid var(--home-rule);
    border-radius: 10px;
    pointer-events: none;
    content: '';
  }
}
</style>
