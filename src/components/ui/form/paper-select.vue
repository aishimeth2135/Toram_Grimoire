<script lang="ts" setup generic="Item extends { name: string }">
import {
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectPortal,
  SelectRoot,
  SelectTrigger,
  SelectViewport,
} from 'reka-ui'
import type { VNodeChild } from 'vue'

defineOptions({ inheritAttrs: false })

interface Props {
  icon: string
  menuClass?: string
  items: readonly Item[]
  by: keyof Item & string
}
interface Slots {
  default?(props: { item: Item }): VNodeChild
  badge?(props: { item: Item }): VNodeChild
}

defineProps<Props>()
defineSlots<Slots>()
const selected = defineModel<Item | null>({ required: true })
</script>

<template>
  <SelectRoot v-model="selected" :by="by">
    <SelectTrigger
      v-bind="$attrs"
      class="group hover:border-primary-line data-[state=open]:border-primary-hint border-line bg-paper flex min-h-11 min-w-0 cursor-pointer items-center justify-between gap-2 rounded-[0.75rem_0.375rem] border px-3 text-left text-lg"
    >
      <cy-icon :icon="icon" class="text-primary-mark shrink-0" />
      <span v-if="selected" class="grow truncate">
        <slot :item="selected">{{ selected.name }}</slot>
      </span>
      <cy-icon
        icon="lucide:chevron-down"
        class="text-primary-mark shrink-0 transition-transform group-data-[state=open]:rotate-180"
      />
    </SelectTrigger>
    <SelectPortal>
      <SelectContent
        data-paper-select
        position="popper"
        :side-offset="4"
        :collision-padding="8"
        :class="menuClass"
        class="paper-theme border-line bg-paper z-100 max-h-[min(50dvh,var(--reka-select-content-available-height))] w-(--reka-select-trigger-width) overflow-hidden rounded-[0.875rem_0.375rem] border shadow-lg"
      >
        <SelectViewport class="p-1">
          <SelectItem
            v-for="item in items"
            :key="String(item[by])"
            :value="item"
            class="data-highlighted:bg-primary-tint data-[state=checked]:bg-primary-selected data-[state=checked]:text-primary-ink flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-2 py-1 outline-none"
          >
            <SelectItemText class="min-w-0 grow">
              <slot :item="item">{{ item.name }}</slot>
            </SelectItemText>
            <slot name="badge" :item="item" />
            <SelectItemIndicator class="flex shrink-0"
              ><cy-icon icon="lucide:check"
            /></SelectItemIndicator>
          </SelectItem>
        </SelectViewport>
      </SelectContent>
    </SelectPortal>
  </SelectRoot>
</template>
