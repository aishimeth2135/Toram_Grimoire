<script lang="ts" setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'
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
    icon="lucide:gem"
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
    <ul class="divide-y divide-(--sim-line) tabular-nums">
      <li
        v-for="item in displayedItems"
        :key="item.base.id"
        class="flex items-center justify-between gap-3 py-2"
      >
        <span>{{ item.base.name }}</span>
        <span class="shrink-0 text-(--sim-muted)">Lv. {{ item.level }}</span>
      </li>
    </ul>
  </CharacterDashboardSideWrapper>
</template>
