<script lang="ts" setup>
import { useI18n } from 'vue-i18n'

import { EquipmentFieldTypes, getEquipmentFieldTypeText } from '@/lib/Character/Character'
import { obtainTypeKeys } from '@/lib/Items/BagItem'

import SimulatorChoice from '@/views/CharacterSimulator/common/simulator-choice.vue'

import { isAllOptionsSelected, toggleAll, useItemFilters } from './filters'
import { useNormalSearchMode } from './modes/normal'
import { type NormalSearchTarget, useItemQueryState } from './setup'

const targetKeys = {
  'name': 'item-query.options-normal.name',
  'material': 'item-query.options-normal.material',
  'obtain-name': 'item-query.options-normal.obtain-name',
  'map': 'item-query.options-normal.map',
} as const satisfies { [K in NormalSearchTarget]: `item-query.options-normal.${K}` }

const { t } = useI18n()
const { state } = useItemQueryState()
const normalMode = useNormalSearchMode()
const { equipmentFieldOptions, obtainOptions, toggleAllEquipmentFilters } = useItemFilters()

const weaponFields = equipmentFieldOptions.filter(
  field => field.id === EquipmentFieldTypes.MainWeapon || field.id === EquipmentFieldTypes.SubWeapon
)
const otherFields = equipmentFieldOptions.filter(field => !weaponFields.includes(field))
</script>

<template>
  <div class="divide-y divide-(--sim-line)">
    <section v-if="state.currentMode === 'normal'" class="pb-2">
      <h3 class="sim-title p-2">{{ t('item-query.search-range') }}<span class="sim-rule" /></h3>
      <div class="grid grid-cols-2 sm:grid-cols-4">
        <SimulatorChoice
          v-for="target in normalMode.state.targets"
          :key="target.value"
          :selected="target.selected"
          @click="target.selected = !target.selected"
        >
          {{ t(targetKeys[target.value]) }}
        </SimulatorChoice>
      </div>
    </section>
    <section class="py-2">
      <div class="flex items-center gap-1">
        <h3 class="sim-title pl-2">
          {{ t('item-query.equipment-detail.equipment-type') }}<span class="sim-rule" />
        </h3>
        <button class="sim-action text-sm" @click="toggleAllEquipmentFilters(true)">
          {{ t('global.select-all') }}
        </button>
        <button class="sim-action text-sm" @click="toggleAllEquipmentFilters(false)">
          {{ t('global.clear') }}
        </button>
      </div>
      <div class="space-y-2">
        <div
          v-for="field in weaponFields"
          :key="field.id"
          class="rounded-xl border border-(--sim-line)"
        >
          <SimulatorChoice
            class="w-full bg-(--sim-haze) text-(--sim-muted)!"
            :selected="isAllOptionsSelected(field.types)"
            @click="toggleAll(field.types, !isAllOptionsSelected(field.types))"
          >
            {{ getEquipmentFieldTypeText(field.id, t) }}
          </SimulatorChoice>
          <div class="grid grid-cols-2 sm:grid-cols-4">
            <SimulatorChoice
              v-for="option in field.types"
              :key="option.value"
              :selected="option.selected"
              @click="option.selected = !option.selected"
            >
              <cy-icon :icon="option.imagePath" />
              {{ option.text }}
            </SimulatorChoice>
          </div>
        </div>
        <div class="grid grid-cols-2 rounded-xl border border-(--sim-line) sm:grid-cols-3">
          <SimulatorChoice
            v-for="field in otherFields"
            :key="field.id"
            :selected="field.types[0].selected"
            @click="field.types[0].selected = !field.types[0].selected"
          >
            <cy-icon :icon="field.types[0].imagePath" />
            {{ getEquipmentFieldTypeText(field.id, t) }}
          </SimulatorChoice>
        </div>
      </div>
    </section>
    <section class="pt-2">
      <SimulatorChoice
        :selected="isAllOptionsSelected(obtainOptions)"
        @click="toggleAll(obtainOptions, !isAllOptionsSelected(obtainOptions))"
      >
        {{ t('item-query.equipment-detail.content-titles.obtains') }}
      </SimulatorChoice>
      <div class="grid grid-cols-2 sm:grid-cols-4">
        <SimulatorChoice
          v-for="option in obtainOptions"
          :key="option.value"
          :selected="option.selected"
          @click="option.selected = !option.selected"
        >
          {{ t(obtainTypeKeys[option.value]) }}
        </SimulatorChoice>
      </div>
    </section>
  </div>
</template>
