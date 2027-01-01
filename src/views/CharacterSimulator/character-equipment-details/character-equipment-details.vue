<script lang="ts" setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import {
  CharacterEquipment,
  EquipmentKinds,
  EquipmentTypes,
} from '@/lib/Character/CharacterEquipment'

import EquipmentIcon from '@/components/views/equipment/equipment-icon.vue'
import CharacterEquipmentDetailsStats from './character-equipment-details-stats.vue'
import CharacterEquipmentLabels from './character-equipment-labels.vue'
import CharacterEquipmentTraitTitle from './character-equipment-trait-title.vue'

import { useCharacterSimulatorState } from '../setup'
import { CharacterEquipmentEditModes } from './setup'

interface Props {
  equipment: CharacterEquipment
  editing?: boolean
  isSub?: boolean
  equipped?: boolean
  readonly?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  editing: false,
  isSub: false,
  equipped: false,
  readonly: false,
})

const { t } = useI18n()

const isSub = computed(() => props.isSub)

const refiningAdditionAmount = computed(() => {
  const eq = props.equipment
  if (!eq.is(EquipmentKinds.Weapon) || !eq.supportRefining || eq.refining <= 0) {
    return 0
  }
  if (isSub.value && eq.type === EquipmentTypes.OneHandSword) {
    return Math.floor((eq.basicValue * eq.refining * eq.refining) / 200) + eq.refining
  }
  return Math.floor((eq.basicValue * eq.refining * eq.refining) / 100) + eq.refining
})

const { editEquipment } = useCharacterSimulatorState()
</script>

<template>
  <article
    class="paper-surface sim-equipment px-4 py-3.5"
    :class="{ '[--app-paper-alpha:100%]': !equipped }"
  >
    <div class="border-rule/60 flex items-start gap-3 border-b pb-2">
      <div
        class="border-rule bg-paper relative mt-1 grid size-15 shrink-0 place-items-center rounded-full border"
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
              : editing
                ? t('character-simulator.equipment-basic-editor.unequipped')
                : t('character-simulator.workbench.candidate')
          }}
          <span v-if="editing" class="text-muted">· {{ equipment.typeText }}</span>
        </div>
        <h1 class="my-1 text-xl/tight wrap-anywhere">
          {{ equipment.name }}
          <span
            v-if="equipment.supportRefining && equipment.refining > 0"
            class="text-primary-ink whitespace-nowrap"
            >+{{ equipment.refiningText }}</span
          >
        </h1>
      </div>
      <button
        v-if="equipped && !editing && !readonly"
        class="paper-action -mt-2 -mr-2"
        :title="t('character-simulator.workbench.edit')"
        @click="editEquipment(equipment, CharacterEquipmentEditModes.Basic)"
      >
        <cy-icon icon="lucide:pencil" width="1.2rem" />
      </button>
    </div>
    <div
      v-if="equipment.is(EquipmentKinds.Weapon) || equipment.is(EquipmentKinds.Armor)"
      class="border-line text-muted flex flex-wrap items-center gap-x-2 border-b py-2 text-sm"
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
    <div class="py-2">
      <CharacterEquipmentDetailsStats v-if="equipment.stats.length" :stats="equipment.stats" />
      <span v-else class="text-muted text-sm">{{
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
</template>
