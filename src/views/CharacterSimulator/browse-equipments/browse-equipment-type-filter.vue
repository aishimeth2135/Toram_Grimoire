<script lang="ts" setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import { useToggleList } from '@/shared/composables/State'

import { CharacterEquipment, type EquipmentTypes } from '@/lib/Character/CharacterEquipment'

import SimulatorChoice from '../common/simulator-choice.vue'
import SimulatorMenu from '../common/simulator-menu.vue'

import { useEquipmentsDisplayedItems } from './setup'

interface Props {
  defaults: EquipmentTypes[]
}

const props = defineProps<Props>()

const types = defineModel<EquipmentTypes[]>({ required: true })

const { t } = useI18n()
const { displayedItems, allTypes } = useEquipmentsDisplayedItems()
const { itemSelected, toggleItem } = useToggleList(types)

const allSelected = computed(() => allTypes.every(itemSelected))

const changed = computed(
  () => types.value.length !== props.defaults.length || !props.defaults.every(itemSelected)
)
</script>

<template>
  <SimulatorMenu :title="t('character-simulator.equipment-basic-editor.equipment-type')">
    <template #trigger="{ shown }">
      <button
        class="sim-action relative w-11"
        :class="{ active: shown || changed }"
        :title="t('character-simulator.equipment-basic-editor.equipment-type')"
      >
        <cy-icon icon="lucide:funnel" width="1.25rem" />
        <span
          v-if="changed"
          class="absolute top-0 right-0 rounded-full bg-[#cf286b] px-1 text-xs text-white"
          >{{ types.length }}</span
        >
      </button>
    </template>
    <template #default>
      <div
        v-for="[key, options] in displayedItems"
        :key="key"
        class="grid grid-cols-2 gap-1 border-b border-(--sim-line) py-1 last:border-0"
      >
        <SimulatorChoice
          v-for="type in options"
          :key="type"
          :selected="itemSelected(type)"
          @click="toggleItem(type)"
        >
          <cy-icon :icon="CharacterEquipment.getImagePath(type)" />
          {{ CharacterEquipment.getTypeText(type) }}
        </SimulatorChoice>
      </div>
    </template>
    <template #actions>
      <SimulatorChoice
        :selected="allSelected"
        @click="types = allSelected ? [] : allTypes.slice()"
        >{{ t('global.select-all') }}</SimulatorChoice
      >
      <button class="sim-action" @click="types = defaults.slice()">{{ t('global.reset') }}</button>
    </template>
  </SimulatorMenu>
</template>
