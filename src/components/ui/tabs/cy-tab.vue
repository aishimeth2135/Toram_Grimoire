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
    class="cy-tab hover:enabled:text-primary-ink data-[state=active]:text-primary-ink text-muted min-h-11 min-w-0 cursor-pointer [text-align:inherit] disabled:cursor-default disabled:opacity-50"
  >
    <slot />
  </TabsTrigger>
</template>
