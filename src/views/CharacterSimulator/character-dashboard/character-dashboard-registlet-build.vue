<script lang="ts" setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'
import { REGISTLET_ICON } from '@/shared/consts/route'
import type { RegistletBuild } from '@/lib/Character/RegistletBuild'
import { CharacterSimulatorRouteNames } from '@/router/Character/enums'

import CharacterDashboardSideWrapper from './character-dashboard-side-wrapper.vue'

interface Props {
  registletBuild: RegistletBuild
}

const props = defineProps<Props>()

const { t } = useI18n()
const characterStore = useCharacterStore()
const displayedItems = computed<RegistletBuild['items']>(() =>
  props.registletBuild.items.filter(item => item.enabled && item.isStat())
)
</script>

<template>
  <CharacterDashboardSideWrapper
    :icon="REGISTLET_ICON"
    :label="t('character-simulator.registlet-build.title')"
    :title="registletBuild.name"
    :tab-path-name="CharacterSimulatorRouteNames.Registlet"
    :disabled-text="
      characterStore.setupOptions.handleRegistlet
        ? ''
        : t('character-simulator.character-dashboard.disabled')
    "
    :empty-text="
      displayedItems.length ? '' : t('character-simulator.character-dashboard.no-registlet')
    "
  >
    <ul class="grid gap-x-6 tabular-nums @xl:grid-cols-2">
      <li
        v-for="item in displayedItems"
        :key="item.base.id"
        class="border-line flex min-w-0 items-center justify-between gap-3 border-b py-2 @xl:justify-start"
      >
        <span>{{ item.base.name }}</span>
        <span class="text-muted shrink-0">Lv. {{ item.level }}</span>
      </li>
    </ul>
  </CharacterDashboardSideWrapper>
</template>
