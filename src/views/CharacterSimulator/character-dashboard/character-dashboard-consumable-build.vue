<script lang="ts" setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'
import type { ConsumableBuild } from '@/lib/Character/ConsumableBuild'
import { CharacterSimulatorRouteNames } from '@/router/Character/enums'

import CharacterDashboardSideWrapper from './character-dashboard-side-wrapper.vue'

interface Props {
  consumableBuild: ConsumableBuild
}

const props = defineProps<Props>()

const { t } = useI18n()
const characterStore = useCharacterStore()
const displayedItems = computed<ConsumableBuild['items']>(() =>
  props.consumableBuild.items.filter(item => item.enabled && item.base.stats.length > 0)
)
</script>

<template>
  <CharacterDashboardSideWrapper
    icon="lucide:flask-round"
    :label="t('character-simulator.consumable-build.title')"
    :title="consumableBuild.name"
    :tab-path-name="CharacterSimulatorRouteNames.Consumable"
    :disabled-text="
      characterStore.setupOptions.handleConsumable
        ? ''
        : t('character-simulator.character-dashboard.disabled')
    "
    :empty-text="
      displayedItems.length ? '' : t('character-simulator.character-dashboard.no-consumable')
    "
  >
    <ul class="grid gap-x-6 tabular-nums @xl:grid-cols-2">
      <li
        v-for="item in displayedItems"
        :key="item.base.id"
        class="border-line flex min-w-0 items-center justify-between gap-3 border-b py-2 @xl:justify-start"
      >
        <span>{{ item.base.name }}</span>
        <span class="text-muted text-right">{{ item.belongCategory.base.name }}</span>
      </li>
    </ul>
  </CharacterDashboardSideWrapper>
</template>
