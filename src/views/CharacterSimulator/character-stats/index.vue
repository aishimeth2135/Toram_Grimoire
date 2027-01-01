<script lang="ts" setup>
import { storeToRefs } from 'pinia'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'

import type { CharacterStatCategoryResult } from '@/stores/views/character/setup'

import PaperSearch from '@/components/ui/form/paper-search.vue'

import CharacterStatItem from './character-stat-item.vue'

import { useCharacterSimulatorState } from '../setup'

defineOptions({
  name: 'CharacterStats',
})

interface Props {
  inPanel?: boolean
}

withDefaults(defineProps<Props>(), { inPanel: false })

const { t } = useI18n()
const query = ref('')

const { characterStatCategoryResults } = storeToRefs(useCharacterStore())

const categoryResults = computed<CharacterStatCategoryResult[]>(() => {
  return characterStatCategoryResults.value
    .map(result => ({
      id: result.id,
      name: result.name,
      stats: result.stats.filter(
        stat =>
          !stat.hidden &&
          (stat.name + stat.id + result.name)
            .toLowerCase()
            .includes(query.value.trim().toLowerCase())
      ),
    }))
    .filter(item => item.stats.length > 0)
})

const { characterSimulatorOptions } = useCharacterSimulatorState()
</script>

<template>
  <PaperSearch
    v-if="inPanel"
    v-model="query"
    :placeholder="t('character-simulator.workbench.search-stats')"
  />
  <div :class="inPanel ? 'py-2' : 'flex justify-end'">
    <cy-button-toggle
      v-model:selected="characterSimulatorOptions.characterStatsDetailPreviewVisible"
      class="min-h-11 text-sm"
      :title="t('character-simulator.character-stat-detail.show-detail-preview')"
    >
      {{
        inPanel
          ? t('character-simulator.character-stat-detail.show-detail-preview')
          : t('character-simulator.character-stat-detail.short-preview')
      }}
    </cy-button-toggle>
  </div>
  <div v-if="!categoryResults.length" class="text-muted py-4 text-sm">
    {{ t('character-simulator.main-tips.no-result') }}
  </div>
  <div v-for="data in categoryResults" :key="data.id" class="mb-4 last:mb-0">
    <h2 class="paper-title mb-1">
      {{ data.name }}
      <span class="paper-rule" />
    </h2>
    <CharacterStatItem
      v-for="stat in data.stats"
      :key="stat.id"
      :character-stat-result="stat"
      :preview-visible="characterSimulatorOptions.characterStatsDetailPreviewVisible"
    />
  </div>
</template>
