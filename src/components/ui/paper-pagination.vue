<script lang="ts" setup>
import {
  PaginationFirst,
  PaginationLast,
  PaginationNext,
  PaginationPrev,
  PaginationRoot,
} from 'reka-ui'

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

function changePage(page: number) {
  emit('update:value', page)
  emit('changed')
}

function changeInput(event: Event) {
  const input = event.currentTarget as HTMLInputElement
  const value = input.valueAsNumber
  const page = Number.isFinite(value)
    ? Math.max(1, Math.min(props.maxPage, Math.trunc(value)))
    : props.value
  input.value = String(page)
  if (page !== props.value) {
    changePage(page)
  }
}

function selectInput(event: Event) {
  const input = event.currentTarget as HTMLInputElement
  input.select()
}
</script>

<template>
  <PaginationRoot
    :page="value"
    :total="maxPage"
    :items-per-page="1"
    :disabled="maxPage < 1"
    class="paper-theme flex items-center justify-center gap-0.5 tabular-nums sm:gap-2"
    @update:page="changePage"
  >
    <PaginationFirst class="sim-action w-11">
      <cy-icon icon="lucide:chevrons-left" />
    </PaginationFirst>
    <PaginationPrev class="sim-action w-11">
      <cy-icon icon="lucide:chevron-left" />
    </PaginationPrev>
    <div
      class="focus-within:border-primary-50 flex min-w-0 items-center gap-1 rounded-xl border border-(--sim-line) bg-(--sim-haze) pr-2 text-sm text-(--sim-muted)"
    >
      <input
        type="number"
        inputmode="numeric"
        min="1"
        :max="maxPage"
        :value="value"
        :disabled="maxPage < 1"
        class="text-primary-80 h-11 w-12 rounded-xl bg-transparent! text-center text-base"
        @change="changeInput"
        @keydown.enter="($event.target as HTMLInputElement).blur()"
        @focus="selectInput"
        @click="selectInput"
      />
      <span>/</span>
      <span>{{ maxPage }}</span>
    </div>
    <PaginationNext class="sim-action w-11">
      <cy-icon icon="lucide:chevron-right" />
    </PaginationNext>
    <PaginationLast class="sim-action w-11">
      <cy-icon icon="lucide:chevrons-right" />
    </PaginationLast>
  </PaginationRoot>
</template>
