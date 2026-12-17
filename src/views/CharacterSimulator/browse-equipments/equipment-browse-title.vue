<script lang="ts" setup>
import { useI18n } from 'vue-i18n'

import { type CharacterEquipment, EquipmentKinds } from '@/lib/Character/CharacterEquipment'

import CharacterEquipmentLabels from '../character-equipment-details/character-equipment-labels.vue'
import CommonEquipmentIconCircle from '../common/common-equipment-icon-circle.vue'

interface Props {
  equipment: CharacterEquipment
  equipped?: boolean
}

withDefaults(defineProps<Props>(), { equipped: false })

const { t } = useI18n()
</script>

<template>
  <span class="flex min-w-0 grow items-center gap-3">
    <CommonEquipmentIconCircle :equipment="equipment" :equipped="equipped" />
    <span class="min-w-0 grow wrap-anywhere">
      <span class="text-(--sim-ink)"
        >{{ equipment.name }}
        <span
          v-if="equipment.supportRefining && equipment.refining > 0"
          class="text-primary-80 whitespace-nowrap"
          >+{{ equipment.refiningText }}</span
        >
      </span>
      <span
        class="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-(--sim-muted) tabular-nums"
      >
        <span v-if="equipped" class="text-(--sim-positive)">{{
          t('character-simulator.browse-equipments.equipped')
        }}</span>
        <span v-if="equipment.supportRefining"
          >{{ equipment.is(EquipmentKinds.Weapon) ? 'ATK' : 'DEF' }}
          {{ equipment.basicValue }}</span
        >
        <span
          v-for="crystal in equipment.crystals"
          :key="crystal.id"
          class="inline-flex min-w-0 items-center gap-1"
          ><cy-icon :icon="crystal.crystalIconPath" small />{{ crystal.name }}</span
        >
        <CharacterEquipmentLabels :equipment="equipment" />
      </span>
    </span>
  </span>
</template>
