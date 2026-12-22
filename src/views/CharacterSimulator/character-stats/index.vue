<script lang="ts" setup>
import { storeToRefs } from 'pinia'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'

import type { CharacterStatCategoryResult } from '@/stores/views/character/setup'

import SimulatorSearch from '../common/simulator-search.vue'

import CharacterStatItem from './character-stat-item.vue'

import { useCharacterSimulatorState } from '../setup'

defineOptions({
  name: 'CharacterStats',
})

interface Props {
  showPreviewToggle?: boolean
}

withDefaults(defineProps<Props>(), { showPreviewToggle: false })

const { t } = useI18n()
const query = ref('')

const { characterStatCategoryResults } = storeToRefs(useCharacterStore())

const categoryResults = computed<CharacterStatCategoryResult[]>(() => {
  return characterStatCategoryResults.value
    .map(result => ({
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
  <SimulatorSearch v-model="query" :placeholder="t('character-simulator.workbench.search-stats')" />
  <div v-if="showPreviewToggle" class="py-2">
    <cy-button-toggle
      v-model:selected="characterSimulatorOptions.characterStatsDetailPreviewVisible"
      >{{ t('character-simulator.character-stat-detail.show-detail-preview') }}</cy-button-toggle
    >
  </div>
  <div v-if="!categoryResults.length" class="py-4 text-sm text-(--sim-muted)">
    {{ t('character-simulator.main-tips.no-result') }}
  </div>
  <div v-for="data in categoryResults" :key="data.name" class="my-4">
    <h2 class="sim-title mb-1">
      {{ data.name }}
      <span class="sim-rule" />
    </h2>
    <CharacterStatItem
      v-for="stat in data.stats"
      :key="data.name + stat.id"
      :character-stat-result="stat"
      :preview-visible="characterSimulatorOptions.characterStatsDetailPreviewVisible"
    />
  </div>
</template>
