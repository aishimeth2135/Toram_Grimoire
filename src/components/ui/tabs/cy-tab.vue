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
  <TabsTrigger
    :value="value"
    :disabled="disabled"
    class="cy-tab hover:enabled:text-primary-80 data-[state=active]:text-primary-80 min-h-11 min-w-0 cursor-pointer [text-align:inherit] text-(--sim-muted) disabled:cursor-default disabled:opacity-50"
  >
    <slot />
  </TabsTrigger>
</template>
