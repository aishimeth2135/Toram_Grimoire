<script lang="ts" setup generic="Value">
import { ListboxItem, ListboxRoot } from 'reka-ui'
import { type VNodeChild, computed } from 'vue'

import CyPopover from './cy-popover.vue'

interface OptionItem {
  id: string | number
  value: Value
}

interface Props {
  value: NoInfer<Value> | null | undefined
  options?: readonly OptionItem[]
  addable?: boolean
  placement?: string
}
interface Emits {
  (evt: 'update:value', value: Value): void
  (evt: 'add-item'): void
}
interface Slots {
  title?(props: { shown: boolean }): VNodeChild
  item?(props: { id?: string | number; value: Value }): VNodeChild
  options?(): VNodeChild
}

const props = withDefaults(defineProps<Props>(), {
  options: () => [],
  addable: false,
  placement: 'bottom-end',
})
const emit = defineEmits<Emits>()
defineSlots<Slots>()

const selectedId = computed(() => props.options.find(item => item.value === props.value)?.id)
</script>

<template>
  <CyPopover :placement="placement">
    <template #default="{ shown }">
      <slot name="title" :shown="shown">
        <div
          class="hover:border-primary-30 flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-(--sim-line) bg-(--sim-paper) px-3"
        >
          <slot v-if="value !== undefined && value !== null" name="item" :value="value" />
          <div v-else class="flex w-full justify-center py-0.5">
            <cy-icon icon="lucide:circle-question-mark" />
          </div>
        </div>
      </slot>
    </template>
    <template #popper="{ hide }">
      <div class="text-(--sim-ink)">
        <slot name="options">
          <ListboxRoot :model-value="selectedId" class="py-0.5">
            <ListboxItem
              v-for="item in options"
              :key="item.id"
              class="data-highlighted:bg-primary-5 flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-3 py-1 outline-none"
              :class="{ 'bg-primary-10 text-primary-80': selectedId === item.id }"
              :value="item.id"
              @select.prevent="(emit('update:value', item.value), hide())"
            >
              <slot :id="item.id" name="item" :value="item.value" />
              <cy-icon
                v-if="selectedId === item.id"
                class="text-primary-80 ml-auto"
                icon="lucide:check"
              />
            </ListboxItem>
          </ListboxRoot>
          <button
            v-if="addable"
            type="button"
            class="sim-action sticky bottom-0 w-full border-t border-(--sim-line) bg-(--sim-paper)"
            @click="(emit('add-item'), hide())"
          >
            <div class="flex py-0.5">
              <cy-icon icon="lucide:circle-plus" />
            </div>
          </button>
        </slot>
      </div>
    </template>
  </CyPopover>
</template>
