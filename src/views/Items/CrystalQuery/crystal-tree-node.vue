<script lang="ts" setup>
import { computed } from 'vue'

import type { StatRestriction } from '@/lib/Character/Stat'
import type { CrystalTreeNode } from '@/lib/Items/CrystalTree'

import { type StatOption, matchingStats } from '@/components/views/items/setup'

interface Props {
  node: CrystalTreeNode
  opened: Set<string>
  matches: Set<string> | null
  stat: StatOption | null
}
interface Emits {
  (evt: 'toggle', id: string): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const matched = computed(() => props.matches?.has(props.node.crystal.id))

function badgeValue(stat: StatRestriction) {
  const { result, title } = stat.getShowData()
  // 一般能力直接去掉標題，ATK 提升等特殊格式的數值則在括號內。
  const text = result.startsWith(title)
    ? result.slice(title.length).trim()
    : (result.match(/[+-]?\d+(?:\.\d+)?[^\s)）]*/)?.[0] ?? stat.showValue())
  return {
    text,
    isBool: stat.isBoolStat,
    conditional: !stat.isPlain(),
    restriction: stat.restrictionTexts().join(' '),
  }
}

const values = computed<ReturnType<typeof badgeValue>[]>(() =>
  props.stat ? matchingStats(props.node.crystal, props.stat).map(badgeValue) : []
)
</script>

<template>
  <div class="flex items-center">
    <button
      type="button"
      :data-tree-match="matched ? '' : undefined"
      class="paper-action bg-paper border-line relative min-h-11 max-w-44 shrink-0 border text-sm"
      :class="{
        'active after:bg-primary-solid after:absolute after:-bottom-px after:left-1/2 after:size-2 after:-translate-x-1/2 after:translate-y-1/2 after:rotate-45':
          opened.has(node.crystal.id),
        'border-primary-mark! text-primary-ink!': matched,
        'pt-3! pb-1!': stat,
        'min-w-20': stat && values.length < 2,
        'min-w-28': values.length > 1,
      }"
      @click="emit('toggle', node.crystal.id)"
    >
      <span
        v-if="stat"
        class="bg-paper absolute top-0 left-1/2 flex -translate-1/2 items-center gap-1 rounded-full border px-2 text-xs/5 font-semibold whitespace-nowrap tabular-nums"
        :class="values.length ? 'border-primary-mark text-primary-ink' : 'border-line text-muted'"
      >
        <span
          v-for="(value, index) in values"
          :key="index"
          class="inline-flex items-center"
          :class="{ 'text-loss': value.text.startsWith('-') }"
          :title="value.restriction || undefined"
        >
          <cy-icon v-if="value.isBool" icon="lucide:check" small />
          <template v-else>{{ value.text }}</template>
          <sup v-if="value.conditional">*</sup>
        </span>
        <template v-if="!values.length">—</template>
      </span>
      <cy-icon :icon="node.crystal.crystalIconPath" width="1.125rem" />
      <span class="wrap-anywhere whitespace-normal">{{ node.crystal.name }}</span>
    </button>
    <template v-if="node.children.length">
      <span class="bg-gold h-px w-3 shrink-0" />
      <div>
        <div
          v-for="child in node.children"
          :key="child.crystal.id"
          class="before:bg-gold after:bg-gold relative pl-3 before:absolute before:inset-y-0 before:left-0 before:w-px after:absolute after:top-1/2 after:left-0 after:h-px after:w-3 first:before:top-1/2 last:before:bottom-1/2"
          :class="stat && node.children.length > 1 ? 'py-3' : 'py-1'"
        >
          <CrystalTreeNode
            :node="child"
            :opened="opened"
            :matches="matches"
            :stat="stat"
            @toggle="emit('toggle', $event)"
          />
        </div>
      </div>
    </template>
  </div>
</template>
