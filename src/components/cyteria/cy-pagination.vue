<script lang="ts" setup>
import {
  PaginationFirst,
  PaginationLast,
  PaginationNext,
  PaginationPrev,
  PaginationRoot,
} from 'reka-ui'
import { ref } from 'vue'

defineOptions({
  name: 'CyPagination',
})

interface Props {
  value: number
  maxPage: number
}
interface Emits {
  (evt: 'update:value', value: number): void
  (evt: 'changed'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const inputFocus = ref(false)

const changePage = (value: number) => {
  if (props.maxPage < 1 || !Number.isFinite(value)) {
    return props.value
  }

  const page = Math.min(Math.max(1, Math.trunc(value)), props.maxPage)
  emit('update:value', page)
  emit('changed')
  return page
}

const changeInput = (event: Event) => {
  const input = event.currentTarget as HTMLInputElement
  input.value = String(changePage(input.valueAsNumber))
}

const selectInput = (event: MouseEvent) => {
  ;(event.currentTarget as HTMLInputElement).select()
}
</script>

<template>
  <PaginationRoot
    as-child
    :page="value"
    :total="maxPage"
    :items-per-page="1"
    :disabled="maxPage < 1"
    @update:page="changePage"
  >
    <div class="cy--pagination-wrapper">
      <div
        class="flex w-full items-center justify-center space-x-1 border border-transparent px-4 duration-300"
        :class="{ 'border-primary-50': inputFocus }"
      >
        <PaginationFirst as-child>
          <cy-button-action icon="ic:round-keyboard-double-arrow-left" />
        </PaginationFirst>
        <PaginationPrev as-child>
          <cy-button-action icon="ic:round-arrow-back" />
        </PaginationPrev>
        <input
          :value="value"
          :disabled="maxPage < 1"
          type="number"
          class="cy--pagination-input"
          @change="changeInput"
          @click="selectInput"
          @focus="inputFocus = true"
          @blur="inputFocus = false"
        />
        <PaginationNext as-child>
          <cy-button-action icon="ic:round-arrow-forward" />
        </PaginationNext>
        <PaginationLast as-child>
          <cy-button-action icon="ic:round-keyboard-double-arrow-right" />
        </PaginationLast>
      </div>
      <div class="text-primary-30 flex items-center space-x-0.5 text-sm">
        <span>{{ value }}</span>
        <cy-icon icon="mdi:slash-forward" small />
        <span>{{ maxPage }}</span>
      </div>
    </div>
  </PaginationRoot>
</template>

<style>
.cy--pagination-wrapper {
  --input-width: 2.125rem;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  width: 100%;
}
.cy--pagination-input {
  outline: 0;
  border: 0;
  width: var(--input-width);
  font-size: 1rem;
  text-align: center;
}
</style>
