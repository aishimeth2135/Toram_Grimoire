<script lang="ts" setup>
import { useI18n } from 'vue-i18n'

import Grimoire from '@/shared/Grimoire'

import type { ConsumableBuild } from '@/lib/Character/ConsumableBuild'

import SimulatorBuildCatalog from '../common/simulator-build-catalog.vue'
import ConsumableCaption from './consumable-caption.vue'

interface Props {
  consumableBuild: ConsumableBuild
}

defineProps<Props>()

const { t } = useI18n()

const groups = Grimoire.Items.consumablesRoot.categorys.map(category => ({
  id: category.id,
  name: category.name,
  items: category.obtainCategorys.flatMap(obtainCategory =>
    obtainCategory.consumables.filter(consumable => consumable.stats.length > 0)
  ),
}))
</script>

<template>
  <SimulatorBuildCatalog
    :groups="groups"
    :selected-items="consumableBuild.items"
    :placeholder="t('character-simulator.consumable-build.search')"
    @toggle="consumableBuild.toggleItem($event)"
  >
    <template #detail="{ item }">
      <ConsumableCaption :consumable="item" />
    </template>
  </SimulatorBuildCatalog>
</template>
