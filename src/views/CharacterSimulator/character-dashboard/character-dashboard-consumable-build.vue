<script lang="ts" setup>
import { computed } from 'vue'

import { ConsumableBuild } from '@/lib/Character/ConsumableBuild'

import { CharacterSimulatorRouteNames } from '@/router/Character/enums'

import CharacterDashboardSideWrapper from './character-dashboard-side-wrapper.vue'

interface Props {
  consumableBuild: ConsumableBuild
}

const props = defineProps<Props>()

const displayedItems = computed(() => {
  return props.consumableBuild.items.filter(item => item.enabled && item.base.stats.length > 0)
})
</script>

<template>
  <CharacterDashboardSideWrapper
    icon="mdi:bottle-tonic-outline"
    :title="consumableBuild.name"
    :tab-path-name="CharacterSimulatorRouteNames.Consumable"
  >
    <div class="space-y-1.5">
      <div v-for="consumable in displayedItems" :key="consumable.base.id" class="flex items-center">
        {{ consumable.base.name }}
        <div class="text-primary-40 ml-2 text-sm">
          {{ consumable.belongCategory.base.name }}
        </div>
      </div>
    </div>
  </CharacterDashboardSideWrapper>
</template>
