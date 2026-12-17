<script lang="ts" setup>
interface Props {
  maxPage: number
}

const props = defineProps<Props>()
const page = defineModel<number>({ required: true })

const change = (input: HTMLInputElement) => {
  if (Number.isFinite(input.valueAsNumber)) {
    page.value = Math.min(props.maxPage, Math.max(1, Math.trunc(input.valueAsNumber)))
  }
  input.value = String(page.value)
}
</script>

<template>
  <div
    class="flex shrink-0 items-center justify-center border-t border-(--sim-line) py-1 tabular-nums"
  >
    <button class="sim-action w-11" :disabled="page <= 1" @click="page = 1">
      <cy-icon icon="lucide:chevrons-left" />
    </button>
    <button class="sim-action w-11" :disabled="page <= 1" @click="page--">
      <cy-icon icon="lucide:chevron-left" />
    </button>
    <input
      type="number"
      inputmode="numeric"
      min="1"
      :max="maxPage"
      :value="page"
      class="h-11 w-12 [appearance:textfield] rounded-xl border border-(--sim-line) bg-(--sim-paper)! text-center [&::-webkit-inner-spin-button]:appearance-none"
      @focus="($event.target as HTMLInputElement).select()"
      @change="change($event.target as HTMLInputElement)"
      @keydown.enter="($event.target as HTMLInputElement).blur()"
    />
    <span class="ml-1 text-sm text-(--sim-muted)">/ {{ maxPage }}</span>
    <button class="sim-action w-11" :disabled="page >= maxPage" @click="page++">
      <cy-icon icon="lucide:chevron-right" />
    </button>
    <button class="sim-action w-11" :disabled="page >= maxPage" @click="page = maxPage">
      <cy-icon icon="lucide:chevrons-right" />
    </button>
  </div>
</template>
