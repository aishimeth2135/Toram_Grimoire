<script lang="ts" setup>
import { useI18n } from 'vue-i18n'
import { CharacterSimulatorRouteNames } from '@/router/Character/enums'

import { useCharacterSimulatorState } from '../setup'

interface Props {
  title: string
  icon: string
  tabPathName?: CharacterSimulatorRouteNames
}

const { t } = useI18n()
const props = defineProps<Props>()

const { setCurrentTab } = useCharacterSimulatorState()

const goTab = () => {
  if (props.tabPathName) {
    setCurrentTab(props.tabPathName)
  }
}
</script>

<template>
  <div class="relative flex w-full items-start gap-3 p-3">
    <div
      class="border-primary-10 flex size-10 shrink-0 items-center justify-center rounded-full border-2"
    >
      <cy-icon :icon="icon" width="1.375rem" />
    </div>
    <div class="min-w-0 grow">
      <button class="sim-action w-full justify-between! px-0! text-left" @click="goTab">
        {{ title }}<cy-icon icon="lucide:square-pen" />
      </button>
      <details class="text-sm">
        <summary class="text-primary-70 cursor-pointer text-sm">
          {{ t('character-simulator.workbench.details') }}
        </summary>
        <slot />
      </details>
    </div>
  </div>
</template>
