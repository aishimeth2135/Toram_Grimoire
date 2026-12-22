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
    class="flex min-h-11 flex-wrap items-center gap-1 border-b border-(--sim-line) px-3 py-2 last:border-0"
    :class="{
      'cursor-pointer': !pure,
      'hover:bg-primary-5': !pure && !selected,
      'text-(--sim-ink)': !selected,
      'bg-primary-10 text-primary-80 shadow-[inset_3px_0_var(--app-primary-70)]': selected,
    }"
  >
    <slot />
  </div>
</template>
