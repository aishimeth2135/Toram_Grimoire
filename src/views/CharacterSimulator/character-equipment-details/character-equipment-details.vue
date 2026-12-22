<script lang="ts" setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import {
  equipmentCategoryKeys,
  CharacterEquipment,
  EquipmentKinds,
  EquipmentTypes,
} from '@/lib/Character/CharacterEquipment'

import EquipmentIcon from '@/components/views/equipment/equipment-icon.vue'
import CharacterEquipmentDetailsSelection from './character-equipment-details-selection.vue'
import CharacterEquipmentDetailsStat from './character-equipment-details-stat.vue'
import CharacterEquipmentLabels from './character-equipment-labels.vue'
import CharacterEquipmentTraitTitle from './character-equipment-trait-title.vue'

import { useCharacterSimulatorState } from '../setup'
import { CharacterEquipmentEditModes } from './setup'

interface Props {
  equipment: CharacterEquipment | null
  compact?: boolean
  isSub?: boolean
  equipped?: boolean
  currentEditMode?: CharacterEquipmentEditModes | null
}
interface Emits {
  (evt: 'update:current-edit-mode', value: CharacterEquipmentEditModes | null): void
}

const props = withDefaults(defineProps<Props>(), {
  compact: false,
  isSub: false,
  equipped: false,
})
const emit = defineEmits<Emits>()

const innerEditMode = computed<CharacterEquipmentEditModes | null>({
  get() {
    return props.currentEditMode ?? null
  },
  set(value) {
    emit('update:current-edit-mode', value)
  },
})
const { t } = useI18n()

const isSub = computed(() => props.isSub)

const refiningAdditionAmount = computed(() => {
  const eq = props.equipment
  if (!eq || !eq.is(EquipmentKinds.Weapon) || !eq.supportRefining || eq.refining <= 0) {
    return 0
  }
  if (isSub.value && eq.type === EquipmentTypes.OneHandSword) {
    return Math.floor((eq.basicValue * eq.refining * eq.refining) / 200) + eq.refining
  }
  return Math.floor((eq.basicValue * eq.refining * eq.refining) / 100) + eq.refining
})

const { editEquipment } = useCharacterSimulatorState()

const goEdit = (mode: CharacterEquipmentEditModes) => {
  if (props.equipment && props.currentEditMode === undefined) {
    editEquipment(props.equipment, mode)
  }
}
</script>

<template>
  <article
    v-if="equipment && compact"
    class="paper-surface sim-equipment px-4 py-3.5"
    :class="{ '[--app-paper-alpha:100%]': !equipped }"
  >
    <div class="border-rule/60 flex items-start gap-3 border-b pb-2">
      <div
        class="border-rule from-paper to-rule/40 inset-ring-paper relative mt-1 grid size-15 shrink-0 place-items-center rounded-full border bg-radial from-40% inset-ring-3"
      >
        <EquipmentIcon :equipment="equipment" width="2.25rem" /><span
          class="bg-gold absolute -bottom-1 size-2 rotate-45"
        />
      </div>
      <div class="min-w-0 grow">
        <div
          class="flex items-center gap-1 text-sm"
          :class="equipped ? 'text-positive' : 'text-muted'"
        >
          <cy-icon :icon="equipped ? 'lucide:circle-check' : 'lucide:arrow-right-left'" />{{
            equipped
              ? t('character-simulator.browse-equipments.equipped')
              : t('character-simulator.workbench.candidate')
          }}
        </div>
        <h1 class="my-1 text-xl leading-tight wrap-anywhere">
          {{ equipment.name }}
          <span
            v-if="equipment.supportRefining && equipment.refining > 0"
            class="text-primary-80 whitespace-nowrap"
            >+{{ equipment.refiningText }}</span
          >
        </h1>
      </div>
      <button
        v-if="equipped"
        class="paper-action -mt-2 -mr-2"
        :title="t('character-simulator.workbench.edit')"
        @click="goEdit(CharacterEquipmentEditModes.Basic)"
      >
        <cy-icon icon="lucide:pencil" width="1.2rem" />
      </button>
    </div>
    <div
      v-if="equipment.is(EquipmentKinds.Weapon) || equipment.is(EquipmentKinds.Armor)"
      class="text-muted mt-2 flex flex-wrap items-center gap-x-2 text-sm"
    >
      {{ equipment.is(EquipmentKinds.Weapon) ? 'ATK' : 'DEF'
      }}<span class="text-ink text-lg"
        >{{ equipment.basicValue
        }}<span v-if="refiningAdditionAmount > 0" class="text-positive">
          +{{ refiningAdditionAmount }}</span
        ></span
      >
      <template v-if="equipment.supportStability"
        ><span class="border-line mx-1 h-4 border-l" />{{
          t('character-simulator.equipment-info.stability')
        }}
        <span class="text-ink text-lg">{{ equipment.stability }}%</span></template
      >
    </div>
    <div class="border-line mt-2 grid grid-cols-2 gap-x-3 border-t py-2">
      <CharacterEquipmentDetailsStat
        v-for="stat in equipment.stats"
        :key="stat.statId"
        :stat="stat"
      />
      <span v-if="!equipment.stats.length" class="text-muted col-span-2 text-sm">{{
        t('character-simulator.equipment-info.stat-empty')
      }}</span>
    </div>
    <div
      v-if="equipment.crystals.length"
      class="border-line flex flex-wrap gap-x-4 gap-y-1 border-t pt-2 text-sm"
    >
      <span v-for="crystal in equipment.crystals" :key="crystal.id" class="flex items-center gap-1"
        ><cy-icon :icon="crystal.crystalIconPath" />{{ crystal.name }}</span
      >
    </div>
    <CharacterEquipmentTraitTitle
      v-if="equipment.trait"
      class="mt-2"
      :equipment-trait="equipment.trait"
    />
    <CharacterEquipmentLabels v-if="equipment.labels.length" :equipment="equipment" class="mt-2" />
  </article>
  <div v-else-if="equipment" class="wd:w-66 relative flex w-full shrink-0 flex-col">
    <cy-tabs
      v-model="innerEditMode"
      direction="vertical"
      plain
      class="paper-surface relative z-5 w-full overflow-clip p-2"
    >
      <cy-icon
        v-if="equipped"
        icon="lucide:circle-check"
        class="text-red-60 absolute -top-3 -right-3 bg-white"
        width="1.5rem"
      />
      <CharacterEquipmentDetailsSelection
        :mode="CharacterEquipmentEditModes.Basic"
        class="px-2 pb-0.5"
        @edit="goEdit"
      >
        <div class="flex items-center px-2 py-1">
          <div>
            <div class="text-ink flex flex-wrap items-center">
              {{ equipment.name }}
              <span
                v-if="equipment.supportRefining && equipment.refining > 0"
                class="text-primary-80 ml-2"
              >
                {{ `+${equipment.refiningText}` }}
              </span>
            </div>
            <div class="text-muted text-sm">
              {{ t(equipmentCategoryKeys[equipment.type]) }}
            </div>
          </div>
          <div
            class="border-line ml-auto flex size-11 shrink-0 items-center justify-center rounded-full border-2"
          >
            <EquipmentIcon :equipment="equipment" width="1.5rem" />
          </div>
        </div>
        <div
          v-if="equipment.is(EquipmentKinds.Weapon) || equipment.is(EquipmentKinds.Armor)"
          class="mt-0.5 pb-1.5"
        >
          <div class="border-line border-b px-2.5">
            <div v-if="equipment.is(EquipmentKinds.Weapon)" class="text-muted text-xs">ATK</div>
            <div v-else class="text-muted text-xs">DEF</div>
            <div class="text-ink flex w-full items-center">
              {{ equipment.basicValue }}
              <span
                v-if="refiningAdditionAmount > 0"
                class="ml-1"
                :class="!isSub ? 'text-primary-80' : 'text-emerald-70'"
              >
                +{{ refiningAdditionAmount }}
              </span>
              <span v-if="equipment.supportStability" class="text-ink ml-auto text-sm">
                {{ `${equipment.stability}%` }}
              </span>
            </div>
          </div>
        </div>
      </CharacterEquipmentDetailsSelection>
      <CharacterEquipmentDetailsSelection
        :mode="CharacterEquipmentEditModes.Stat"
        class="px-4 py-1"
        @edit="goEdit"
      >
        <div v-if="equipment.stats.length > 0" class="px-0.5">
          <CharacterEquipmentDetailsStat
            v-for="stat in equipment.stats"
            :key="stat.statId"
            :stat="stat"
          />
        </div>
        <div v-else class="text-muted pt-1 text-sm">
          {{ t('character-simulator.equipment-info.stat-empty') }}
        </div>
      </CharacterEquipmentDetailsSelection>
      <CharacterEquipmentDetailsSelection
        v-if="equipment.supportCrystal"
        :mode="CharacterEquipmentEditModes.Crystal"
        class="space-y-1.5 px-2 py-1.5"
        @edit="goEdit"
      >
        <template v-if="equipment.crystals.length > 0">
          <div
            v-for="crystal in equipment.crystals"
            :key="crystal.id"
            class="flex w-full items-center pl-2"
          >
            <cy-icon :icon="crystal.crystalIconPath" />
            <span class="text-ink ml-1 text-sm">{{ crystal.name }}</span>
          </div>
        </template>
        <div v-else class="text-muted px-2 text-sm">
          {{ t('character-simulator.equipment-info.crystal-empty') }}
        </div>
      </CharacterEquipmentDetailsSelection>
      <CharacterEquipmentDetailsSelection
        v-if="equipment.supportTrait"
        :mode="CharacterEquipmentEditModes.Trait"
        class="px-4 py-1"
        @edit="goEdit"
      >
        <CharacterEquipmentTraitTitle
          v-if="equipment.trait"
          :equipment-trait="equipment.trait"
          class="py-0.5"
        />
        <div v-else class="text-muted text-sm">
          {{ t('character-simulator.equipment-info.trait-empty') }}
        </div>
      </CharacterEquipmentDetailsSelection>
      <CharacterEquipmentLabels
        :equipment="equipment"
        class="mt-0.5 w-full justify-end py-1 pr-1 pl-6"
      />
    </cy-tabs>
  </div>
  <div v-else class="border-line flex w-66 justify-center border py-8">
    <cy-icon icon="lucide:ellipsis" width="2rem" />
  </div>
</template>
