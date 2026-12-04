<script lang="ts" setup generic="Value">
import { ListboxItem, ListboxRoot } from 'reka-ui'
import { computed } from 'vue'

import CyPopover from './cy-popover/cy-popover.vue'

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

const props = withDefaults(defineProps<Props>(), {
  options: () => [],
  addable: false,
  placement: 'bottom-end',
})
const emit = defineEmits<Emits>()

const selectedId = computed(() => props.options.find(item => item.value === props.value)?.id)
</script>

<template>
  <CyPopover class="cy--options" :placement="placement">
    <template #default="{ shown }">
      <slot name="title" :shown="shown">
        <div
          class="cy--options-item cy--options-title border-primary-30 hover:border-primary-50 flex items-center border bg-white duration-200"
        >
          <slot v-if="value !== undefined && value !== null" name="item" :value="value" />
          <div v-else class="flex w-full justify-center py-0.5">
            <cy-icon icon="ic:outline-help-outline" />
          </div>
        </div>
      </slot>
    </template>
    <template #popper="{ hide }">
      <div class="cy--options-items-wrapper">
        <slot name="options">
          <ListboxRoot :model-value="selectedId" class="py-0.5">
            <ListboxItem
              v-for="item in options"
              :key="item.id"
              class="cy--options-item"
              :value="item.id"
              @select.prevent="(emit('update:value', item.value), hide())"
            >
              <slot :id="item.id" name="item" :value="item.value" />
            </ListboxItem>
          </ListboxRoot>
          <button
            v-if="addable"
            type="button"
            class="cy--options-item border-primary-30 sticky bottom-0 w-full justify-center border-t bg-white"
            @click="(emit('add-item'), hide())"
          >
            <div class="flex py-0.5">
              <cy-icon icon="ic-round-add-circle-outline" />
            </div>
          </button>
        </slot>
      </div>
    </template>
  </CyPopover>
</template>

<style>
@reference "@/tailwind.css";

.cy--options-title,
.cy--options-items-wrapper {
  width: 100%;
  max-width: 20rem;
}

.cy--options-items-wrapper {
  max-height: 40vh;
  overflow-y: auto;
}

.cy--options-item {
  display: flex;
  transition-duration: 200ms;
  cursor: pointer;
  padding-inline: --spacing(2);
  padding-block: --spacing(1.5);

  &:hover,
  &[data-state='checked'] {
    background-color: var(--color-primary-5);
  }
}
</style>
