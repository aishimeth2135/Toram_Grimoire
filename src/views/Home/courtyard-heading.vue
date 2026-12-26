<script lang="ts" setup>
interface Props {
  tag: 'h2' | 'h3'
  title: string
}

defineProps<Props>()
</script>

<template>
  <component
    :is="tag"
    class="flex items-center justify-center gap-2.5 font-normal tracking-[0.09em]"
  >
    <span class="home-rule" />
    {{ title }}
    <span class="home-rule rotate-180" />
  </component>
</template>

<style scoped>
.home-rule {
  position: relative;
  background: linear-gradient(to left, var(--home-rule), transparent);
  width: 17%;
  height: 1px;

  &::after {
    position: absolute;
    top: 50%;
    right: 0;
    transform: translate(50%, -50%);
    clip-path: polygon(50% 0, 65% 36%, 100% 50%, 65% 64%, 50% 100%, 35% 64%, 0 50%, 35% 36%);
    background: var(--app-gold);
    width: 0.4375rem;
    height: 0.625rem;
    content: '';
  }
}
</style>
