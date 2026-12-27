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
    <ul class="grid gap-x-6 tabular-nums @xl:grid-cols-2">
      <li
        v-for="item in displayedItems"
        :key="item.foodBase.foodBaseId"
        class="border-line flex min-w-0 items-center justify-between gap-3 border-b py-2 @xl:justify-start"
      >
        <span>{{ item.stat().show() }}</span>
        <span class="text-muted shrink-0">Lv. {{ item.level }}</span>
      </li>
    </ul>
  </CharacterDashboardSideWrapper>
</template>
