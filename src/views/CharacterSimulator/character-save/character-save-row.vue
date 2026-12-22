<script lang="ts" setup>
interface Props {
  icon: string
}

defineProps<Props>()
</script>

<template>
  <div class="sim-paper flex flex-col items-start p-4 sm:flex-row">
    <div
      class="bg-primary-5 mr-3 mb-2 flex size-11 shrink-0 items-center justify-center rounded-full"
    >
      <cy-icon :icon="icon" width="1.5rem" />
    </div>
    <div class="min-w-0">
      <slot />
    </div>
  </div>
</template>
