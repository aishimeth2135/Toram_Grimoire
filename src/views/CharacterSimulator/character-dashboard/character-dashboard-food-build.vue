<script lang="ts" setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'
import type { FoodsBuild } from '@/lib/Character/FoodBuild'
import { CharacterSimulatorRouteNames } from '@/router/Character/enums'

import CharacterDashboardSideWrapper from './character-dashboard-side-wrapper.vue'

interface Props {
  foodBuild: FoodsBuild
}

const props = defineProps<Props>()

const { t } = useI18n()
const characterStore = useCharacterStore()
const displayedItems = computed<FoodsBuild['selectedFoods']>(() => props.foodBuild.selectedFoods)
</script>

<template>
  <CharacterDashboardSideWrapper
    icon="lucide:apple"
    :label="t('character-simulator.food-build.title')"
    :title="foodBuild.name"
    :tab-path-name="CharacterSimulatorRouteNames.Food"
    :disabled-text="
      characterStore.setupOptions.handleFood
        ? ''
        : t('character-simulator.character-dashboard.disabled')
    "
    :empty-text="displayedItems.length ? '' : t('character-simulator.character-dashboard.no-food')"
  >
    <ul class="divide-y divide-(--sim-line) tabular-nums">
      <li
        v-for="item in displayedItems"
        :key="item.foodBase.foodBaseId"
        class="flex items-center justify-between gap-3 py-2"
      >
        <span>{{ item.stat().show() }}</span>
        <span class="shrink-0 text-(--sim-muted)">Lv. {{ item.level }}</span>
      </li>
    </ul>
  </CharacterDashboardSideWrapper>
</template>
