<template>
  <div
    class="grid size-8 shrink-0 place-items-center rounded-full"
    :class="
      color === 'emerald'
        ? 'bg-emerald-10 text-emerald-80'
        : 'bg-(--skill-tint) text-(--skill-muted)'
    "
  >
    <cy-icon :icon="icon" class="text-inherit" />
  </div>
</template>

<script lang="ts" setup>
interface Props {
  icon: string
  color?: 'primary' | 'emerald'
}

withDefaults(defineProps<Props>(), {
  color: 'primary',
})
</script>
