<script lang="ts" setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import Grimoire from '@/shared/Grimoire'

import type { CharacterStat } from '@/lib/Character/Character'
import type { CharacterComparisonTable } from '@/lib/Character/CharacterComparisonTable'

import CharacterDashboardSection from '../character-dashboard/character-dashboard-section.vue'

import type { CharacterComparisonColumn } from './setup'

interface Props {
  table: CharacterComparisonTable
  columns: CharacterComparisonColumn[]
}

const props = defineProps<Props>()
const { t } = useI18n()
const stats = computed<CharacterStat[]>(() => {
  const available = Grimoire.Character.characterStatCategoryList.flatMap(category => category.stats)
  return props.table.characterStatIds
    .map(id => available.find(stat => stat.id === id && stat.options.hidden !== 0))
    .filter((stat): stat is CharacterStat => !!stat)
})

const displayValue = (column: CharacterComparisonColumn, id: string) => {
  const stat = column.stats.get(id)
  return !stat || stat.hidden ? '-' : stat.displayValue
}
</script>

<template>
  <CharacterDashboardSection
    :title="table.name || t('character-simulator.character-comparison.new-table')"
    level="secondary"
    default-expanded
  >
    <div v-if="stats.length" class="overflow-x-auto">
      <table class="w-full border-separate border-spacing-0 text-right tabular-nums">
        <thead>
          <tr>
            <th
              scope="col"
              class="sticky left-0 min-w-22 bg-(--sim-paper) p-2 text-left text-sm font-normal text-(--sim-muted)"
            >
              {{ t('character-simulator.character-stats') }}
            </th>
            <th
              v-for="(column, index) in columns"
              :key="column.character.id"
              scope="col"
              :class="index === 0 ? 'bg-primary-10 text-primary-80' : 'text-(--sim-muted)'"
              class="min-w-22 p-2 text-sm font-normal"
              :style="{ width: 100 / (columns.length + 1) + '%' }"
            >
              <cy-icon v-if="index === 0" icon="lucide:check" class="text-primary-80" />
              {{ column.character.name }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="stat in stats" :key="stat.id">
            <th
              scope="row"
              class="sticky left-0 border-t border-(--sim-line) bg-(--sim-paper) p-2 text-left text-sm font-normal"
            >
              {{ stat.name }}
            </th>
            <td
              v-for="(column, index) in columns"
              :key="column.character.id"
              :class="{ 'bg-primary-5 text-primary-80': index === 0 }"
              class="border-t border-(--sim-line) p-2 whitespace-nowrap"
            >
              {{ displayValue(column, stat.id) }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <p v-else class="p-4 text-sm text-(--sim-muted)">
      {{ t('character-simulator.character-comparison.no-stats') }}
    </p>
  </CharacterDashboardSection>
</template>
