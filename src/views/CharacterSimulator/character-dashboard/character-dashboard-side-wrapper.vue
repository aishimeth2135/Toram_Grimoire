<script lang="ts" setup>
import { ref, type VNodeChild } from 'vue'
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'
import { CharacterSimulatorRouteNames } from '@/router/Character/enums'

import { useCharacterSimulatorState } from '../setup'

interface Props {
  label: string
  title: string
  icon: string
  tabPathName: CharacterSimulatorRouteNames
  disabledText?: string
  emptyText?: string
}
interface Slots {
  default(): VNodeChild
  summary?(): VNodeChild
}

const props = defineProps<Props>()
defineSlots<Slots>()

const { t } = useI18n()
const characterStore = useCharacterStore()
const { setCurrentTab } = useCharacterSimulatorState()
const expanded = ref(false)

const edit = () => {
  if (props.tabPathName !== CharacterSimulatorRouteNames.Equipment) {
    characterStore.setCurrentCharacter(characterStore.currentCharacter)
  }
  void setCurrentTab(props.tabPathName)
}
</script>

<template>
  <div class="min-w-0 py-1">
    <div class="flex items-center gap-1">
      <button
        type="button"
        class="hover:bg-primary-tint flex min-h-14 min-w-0 grow cursor-pointer items-center gap-3 rounded-xl p-2 text-left"
        @click="expanded = !expanded"
      >
        <span
          class="text-primary-ink bg-primary-tint grid size-9 shrink-0 place-items-center rounded-xl"
        >
          <cy-icon :icon="icon" width="1.25rem" class="text-primary-ink" />
        </span>
        <span class="grid min-w-0 grow items-center gap-x-3 @min-[30rem]:grid-cols-[7rem_1fr]">
          <span class="text-muted text-sm">{{ label }}</span>
          <span class="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
            <span class="tabular-nums">{{ title }}</span>
            <slot name="summary" />
            <span v-if="disabledText" class="text-loss text-sm">{{ disabledText }}</span>
          </span>
        </span>
        <cy-icon
          :icon="expanded ? 'lucide:chevron-up' : 'lucide:chevron-down'"
          class="text-primary-ink shrink-0"
        />
      </button>
      <button type="button" class="paper-action shrink-0 text-sm" @click="edit">
        <cy-icon icon="lucide:square-pen" class="hidden! @sm:inline-block!" />{{
          t('character-simulator.workbench.edit')
        }}
      </button>
    </div>
    <div v-if="expanded" class="border-line mx-2 border-t py-2 text-sm">
      <p v-if="emptyText" class="text-muted py-1">{{ emptyText }}</p>
      <slot v-else />
    </div>
  </div>
</template>
