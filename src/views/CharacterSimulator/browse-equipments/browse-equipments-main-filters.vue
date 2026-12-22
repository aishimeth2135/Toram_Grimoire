<script lang="ts" setup>
import { useI18n } from 'vue-i18n'

import type { CharacterBuildLabel } from '@/lib/Character/Character'
import type { EquipmentTypes } from '@/lib/Character/CharacterEquipment'

import SimulatorChoice from '../common/simulator-choice.vue'
import SimulatorMenu from '../common/simulator-menu.vue'
import SimulatorSearch from '../common/simulator-search.vue'
import BrowseEquipmentTypeFilter from './browse-equipment-type-filter.vue'

import { getEquipmentLabelColorClasses } from '../common/equipment-label-colors'

interface Props {
  fieldTypes: EquipmentTypes[]
  labelOptions: CharacterBuildLabel[]
}

defineProps<Props>()

const query = defineModel<string>('query', { required: true })
const types = defineModel<EquipmentTypes[]>('types', { required: true })
const labels = defineModel<CharacterBuildLabel[]>('labels', { required: true })

const { t } = useI18n()

const toggleLabel = (label: CharacterBuildLabel) => {
  labels.value = labels.value.includes(label)
    ? labels.value.filter(item => item !== label)
    : [...labels.value, label]
}
</script>

<template>
  <div class="flex shrink-0 items-center gap-1 border-b border-(--sim-line) p-2">
    <SimulatorSearch
      v-model="query"
      class="grow"
      :placeholder="t('character-simulator.browse-equipments.search')"
      :title="t('character-simulator.browse-equipments.search-scope')"
    />
    <BrowseEquipmentTypeFilter v-model="types" :defaults="fieldTypes" />
    <SimulatorMenu :title="t('character-simulator.equipment-basic-editor.equipment-label')">
      <template #trigger="{ shown }">
        <button
          class="sim-action relative w-11"
          :class="{ active: shown || labels.length }"
          :title="t('character-simulator.equipment-basic-editor.equipment-label')"
        >
          <cy-icon icon="lucide:tag" width="1.25rem" />
          <span
            v-if="labels.length"
            class="absolute top-0 right-0 rounded-full bg-[#cf286b] px-1 text-xs text-white"
            >{{ labels.length }}</span
          >
        </button>
      </template>
      <template #default>
        <SimulatorChoice
          v-for="label in labelOptions"
          :key="label.id"
          class="w-full"
          :selected="labels.includes(label)"
          @click="toggleLabel(label)"
        >
          <span
            class="size-3 shrink-0 rounded-sm"
            :class="getEquipmentLabelColorClasses(label.color).background"
          />
          {{ label.text }}
        </SimulatorChoice>
        <p v-if="!labelOptions.length" class="p-3 text-sm text-(--sim-muted)">
          {{ t('character-simulator.browse-equipments.no-labels') }}
        </p>
      </template>
      <template #actions>
        <button class="sim-action ml-auto" :disabled="!labels.length" @click="labels = []">
          {{ t('global.reset') }}
        </button>
      </template>
    </SimulatorMenu>
  </div>
</template>
