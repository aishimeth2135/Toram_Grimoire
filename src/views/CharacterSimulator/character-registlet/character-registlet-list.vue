<script lang="ts" setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import Grimoire from '@/shared/Grimoire'

import type { RegistletBuild } from '@/lib/Character/RegistletBuild'
import { registletCategoryKeys, type RegistletItemBase } from '@/lib/Registlet/RegistletItem'

import RegistletCaption from '@/components/views/registlet/registlet-caption.vue'

import SimulatorBuildCatalog from '../common/simulator-build-catalog.vue'

interface Props {
  registletBuild: RegistletBuild
}

defineProps<Props>()

const { t } = useI18n()

const groups = computed<{ id: string; name: string; items: RegistletItemBase[] }[]>(() =>
  [
    Grimoire.Registlet.statCategory,
    Grimoire.Registlet.skillCategory,
    Grimoire.Registlet.specialCategory,
  ].map(category => ({
    id: category.id,
    name: t(registletCategoryKeys[category.id]),
    items: category.items,
  }))
)
</script>

<template>
  <SimulatorBuildCatalog
    :groups="groups"
    :selected-items="registletBuild.items"
    :placeholder="t('character-simulator.registlet-build.search')"
    @toggle="registletBuild.toggleItem($event)"
  >
    <template #detail="{ item }">
      <RegistletCaption :registlet-item="item" />
    </template>
  </SimulatorBuildCatalog>
</template>
