<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import type { CharacterStatCategoryResult } from '@/stores/views/character/setup'

interface Props {
  before: CharacterStatCategoryResult[]
  after: CharacterStatCategoryResult[]
}

const props = defineProps<Props>()
const { t } = useI18n()
const changedOnly = ref(true)

interface ComparisonRow {
  id: string
  name: string
  group: string
  groupId: string
  before: string
  after: string
  changed: boolean
  delta: number
}

// Include stats that appear or disappear when switching equipment.
const rows = computed<ComparisonRow[]>(() => {
  const before = new Map(
    props.before.flatMap(group => group.stats.map(stat => [stat.id, stat] as const))
  )
  return props.after.flatMap(group =>
    group.stats.flatMap(stat => {
      const old = before.get(stat.id)
      if (!old || (old.hidden && stat.hidden)) {
        return []
      }

      const isBool = stat.origin.isBoolStat
      const delta = isBool
        ? Number(!stat.hidden) - Number(!old.hidden)
        : stat.resultValue - old.resultValue

      return [
        {
          id: stat.id,
          name: stat.name,
          groupId: group.id,
          group: group.name,
          before: isBool ? (old.hidden ? '—' : '✓') : old.displayValue,
          after: isBool ? (stat.hidden ? '—' : '✓') : stat.displayValue,
          changed: delta !== 0 || old.hidden !== stat.hidden,
          delta,
        },
      ]
    })
  )
})

const changes = computed<ComparisonRow[]>(() => rows.value.filter(row => row.changed))
const filtered = computed<ComparisonRow[]>(() => (changedOnly.value ? changes.value : rows.value))
</script>

<template>
  <div>
    <div class="paper-tabs mb-2 grid grid-cols-2">
      <button class="paper-action" :class="{ active: changedOnly }" @click="changedOnly = true">
        {{ t('character-simulator.workbench.changed') }} {{ changes.length }}
      </button>
      <button class="paper-action" :class="{ active: !changedOnly }" @click="changedOnly = false">
        {{ t('global.all') }} {{ rows.length }}
      </button>
    </div>
    <div
      class="mt-3 grid grid-cols-[1fr_minmax(4rem,auto)_minmax(4rem,auto)] items-center gap-x-2 text-right tabular-nums"
    >
      <div class="text-muted text-left text-sm">
        {{ t('character-simulator.workbench.stats') }}
      </div>
      <div class="text-muted text-sm">{{ t('character-simulator.workbench.before') }}</div>
      <div class="text-muted text-sm">{{ t('character-simulator.workbench.after') }}</div>
      <template v-for="(row, i) in filtered" :key="row.id">
        <div
          v-if="filtered[i - 1]?.groupId !== row.groupId"
          class="bg-primary-tint text-primary-ink col-span-3 mt-2 rounded-lg px-2 py-1 text-left text-sm"
        >
          {{ row.group }}
        </div>
        <span class="py-2 text-left">{{ row.name }}</span>
        <span>{{ row.before }}</span>
        <span :class="{ 'text-positive': row.delta > 0, 'text-loss': row.delta < 0 }">
          {{ row.after }}
        </span>
      </template>
    </div>
    <p v-if="!filtered.length" class="text-muted py-4">
      {{
        changedOnly
          ? t('character-simulator.main-tips.character-stats-compare-no-result')
          : t('character-simulator.main-tips.no-result')
      }}
    </p>
  </div>
</template>
