<script lang="ts" setup>
interface Props {
  selected?: boolean
  pure?: boolean
}

withDefaults(defineProps<Props>(), {
  selected: false,
  pure: false,
})
</script>

<template>
  <div
    class="border-line flex min-h-11 flex-wrap items-center gap-1 border-b px-3 py-2 last:border-0"
    :class="{
      'cursor-pointer': !pure,
      'hover:bg-primary-tint': !pure && !selected,
      'text-ink': !selected,
      'bg-primary-selected text-primary-ink shadow-selected-edge': selected,
    }"
  >
    <slot />
  </div>
</template>
