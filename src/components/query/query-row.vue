<script lang="ts" setup>
import { type VNodeChild, ref, watch } from 'vue'

interface Props {
  name: string
  icon: string
  expanded: boolean
}
interface Slots {
  summary(): VNodeChild
  default(): VNodeChild
}

const props = defineProps<Props>()
defineSlots<Slots>()

const open = ref(props.expanded)

watch(
  () => props.expanded,
  value => {
    open.value = value
  }
)
</script>

<template>
  <article class="last:rounded-b-[14px]" :class="{ 'bg-primary-5/50': open }">
    <button
      type="button"
      class="hover:bg-primary-5 flex min-h-14 w-full cursor-pointer items-center gap-2 px-3 py-2 text-left sm:gap-3 sm:px-4"
      :class="{ 'bg-primary-5 shadow-[inset_3px_0_var(--app-primary-60)]': open }"
      @click="open = !open"
    >
      <cy-icon :icon="icon" width="1.5rem" class="text-primary-70" />
      <span class="min-w-0 flex-1">{{ name }}</span>
      <div class="max-w-[46%] text-right text-sm text-(--sim-muted)">
        <slot name="summary" />
      </div>
      <cy-icon
        :icon="open ? 'lucide:chevron-up' : 'lucide:chevron-down'"
        :class="open ? 'text-primary-80' : 'text-(--sim-muted)'"
      />
    </button>
    <div v-if="open" class="space-y-3 p-3 sm:px-4">
      <slot />
    </div>
  </article>
</template>
