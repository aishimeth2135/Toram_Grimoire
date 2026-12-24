<script lang="ts" setup>
interface Props {
  label: string
  icon: string
  active?: boolean
  marked?: boolean
}

withDefaults(defineProps<Props>(), { active: false, marked: false })
</script>

<template>
  <button
    type="button"
    class="paper-action relative min-w-11 flex-col gap-0! px-1! text-sm sm:flex-row sm:gap-2! sm:px-3!"
    :class="{ active: active || marked }"
  >
    <cy-icon :icon="icon" />
    {{ label }}
    <span v-if="marked" class="bg-primary-highlight absolute top-1 right-1 size-1.5 rounded-full" />
  </button>
</template>
