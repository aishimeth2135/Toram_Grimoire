<script lang="ts" setup>
interface Props {
  text: string
  danger?: boolean
}

withDefaults(defineProps<Props>(), { danger: false })
</script>

<template>
  <p
    class="flex items-start gap-2 text-sm"
    :class="danger ? 'text-(--sim-loss)' : 'text-primary-80'"
  >
    <cy-icon
      class="icon-first-line text-current"
      small
      :icon="danger ? 'lucide:triangle-alert' : 'lucide:info'"
    />
    {{ text }}
  </p>
</template>
