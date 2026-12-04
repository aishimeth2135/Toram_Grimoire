<script lang="ts" setup>
import { TabsTrigger } from 'reka-ui'

interface Props {
  value: string | number
  disabled?: boolean
}

withDefaults(defineProps<Props>(), {
  disabled: false,
})
</script>

<template>
  <TabsTrigger :value="value" :disabled="disabled" class="cy-tab">
    <slot />
  </TabsTrigger>
</template>

<style>
@reference "@/tailwind.css";

.cy-tab {
  transition-duration: 150ms;
  cursor: pointer;
  color: var(--color-gray-50);
  text-align: inherit;

  &[data-state='active'] {
    color: var(--color-primary-80);
  }

  &:disabled {
    cursor: not-allowed;
    color: var(--color-gray-40);

    &:hover {
      background-color: --alpha(var(--color-gray-10) / 50%);
    }
  }
}
</style>
