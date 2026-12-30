<script lang="ts" setup>
import { type VNodeChild, ref, watch } from 'vue'

interface Props {
  name: string
  icon: string
  expanded: boolean
}
interface Emits {
  (evt: 'toggle', open: boolean): void
}
interface Slots {
  summary(): VNodeChild
  default(): VNodeChild
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()
defineSlots<Slots>()

const open = ref(props.expanded)

function toggle() {
  open.value = !open.value
  emit('toggle', open.value)
}

watch(
  () => props.expanded,
  value => {
    open.value = value
  }
)
</script>

<template>
  <article class="last:rounded-b-[0.875rem]" :class="{ 'bg-primary-tint/50': open }">
    <button
      type="button"
      class="hover:bg-primary-tint flex min-h-14 w-full cursor-pointer items-center gap-2 px-3 py-2 text-left sm:gap-3 sm:px-4"
      :class="{ 'bg-primary-tint shadow-expanded-edge': open }"
      @click="toggle"
    >
      <cy-icon :icon="icon" width="1.5rem" class="text-primary-mark" />
      <span class="min-w-0 flex-1">{{ name }}</span>
      <div class="text-muted max-w-[46%] text-right text-sm">
        <slot name="summary" />
      </div>
      <cy-icon
        :icon="open ? 'lucide:chevron-up' : 'lucide:chevron-down'"
        :class="open ? 'text-primary-ink' : 'text-muted'"
      />
    </button>
    <div v-if="open" class="space-y-3 p-3 sm:px-4">
      <slot />
    </div>
  </article>
</template>
