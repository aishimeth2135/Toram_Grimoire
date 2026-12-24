<script lang="ts" setup>
import { enchantEquipmentKeys } from '@/components/views/enchant/translationKeys'
import { storeToRefs } from 'pinia'
import { computed, inject, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import { useEnchantStore } from '@/stores/views/enchant'

import { CHARACTER_MAX_LEVEL } from '@/lib/Character/Character'
import { type EnchantEquipment, EnchantEquipmentTypes } from '@/lib/Enchant/Enchant'

import PaperNumberField from '@/components/ui/form/paper-number-field.vue'
import PaperChoice from '@/components/ui/form/paper-choice.vue'

import EnchantCommonSetting from '@/components/views/enchant/enchant-common-setting.vue'
import EnchantDollStepWrapper from './enchant-doll-step-wrapper.vue'

import { EnchantDollInjectionKey } from './injection-keys'
import { StepIds } from './setup'

const { doll, equipmentState, currentStep, nextStep } = inject(EnchantDollInjectionKey)!
const { t } = useI18n()

const setConfig = ref(false)

const store = useEnchantStore()
const { config } = storeToRefs(store)

const equipmentTypeOptions = [
  {
    icon: 'lucide:sword',
    color: 'bg-primary-surface text-primary-highlight',
    label: 'main-weapon',
    type: EnchantEquipmentTypes.MainWeapon,
    isOriginalElement: false,
  },
  {
    icon: 'lucide:shirt',
    color: 'bg-blue-tint text-blue-accent',
    label: 'body-armor',
    type: EnchantEquipmentTypes.BodyArmor,
    isOriginalElement: false,
  },
  {
    icon: 'lucide:flame',
    color: 'bg-orange-tint text-orange-ink',
    label: 'main-weapon_original-element',
    type: EnchantEquipmentTypes.MainWeapon,
    isOriginalElement: true,
  },
] as const

const currentEquipment = computed<EnchantEquipment>(() => doll.value.build.equipment)

const equipmentLabel = computed(() => {
  const { fieldType, isOriginalElement } = currentEquipment.value
  const option = equipmentTypeOptions.find(
    item => item.type === fieldType && item.isOriginalElement === isOriginalElement
  )
  return t(enchantEquipmentKeys[option?.label ?? fieldType])
})

const chooseEquipment = (item: (typeof equipmentTypeOptions)[number]) => {
  currentEquipment.value.fieldType = item.type
  currentEquipment.value.isOriginalElement = item.isOriginalElement
  if (item.type === EnchantEquipmentTypes.BodyArmor) {
    const weaponStats = doll.value.positiveStats.filter(
      stat => stat.itemBase.belongCategory.weaponOnly
    )
    for (const stat of weaponStats) {
      doll.value.removePositiveStat(stat)
    }
  }

  setConfig.value = false
  nextStep()
}
</script>

<template>
  <EnchantDollStepWrapper
    :step-id="StepIds.Equipment"
    :question="t('enchant-doll.equipment.select-type.title')"
    :reply="equipmentLabel"
  >
    <div class="ml-auto grid max-w-xl gap-3 pt-3 sm:grid-cols-3">
      <button
        v-for="item in equipmentTypeOptions"
        :key="item.label"
        type="button"
        class="paper-surface hover:border-primary-hint! hover:bg-primary-tint! flex min-h-11 cursor-pointer items-center gap-3 rounded-tr-sm! p-3 text-left transition sm:flex-col sm:justify-center sm:py-5 sm:text-center sm:hover:-translate-y-1"
        @click="chooseEquipment(item)"
      >
        <span
          class="grid size-10 shrink-0 place-items-center rounded-full sm:size-12"
          :class="item.color"
        >
          <cy-icon class="text-inherit" :icon="item.icon" width="1.5rem" />
        </span>
        <span>{{ t(enchantEquipmentKeys[item.label]) }}</span>
        <cy-icon icon="lucide:chevron-right" class="text-primary-hint ml-auto sm:hidden" />
      </button>
    </div>
    <div class="ml-auto flex max-w-xl flex-col items-end gap-2">
      <button class="paper-action" :class="{ active: setConfig }" @click="setConfig = !setConfig">
        <cy-icon icon="lucide:sliders-horizontal" />
        {{ t('enchant-doll.equipment.set-config.title') }}
        <cy-icon :icon="setConfig ? 'lucide:chevron-up' : 'lucide:chevron-down'" />
      </button>
      <p v-if="config.characterLevel < CHARACTER_MAX_LEVEL" class="text-loss text-sm">
        {{ t('enchant-doll.equipment.set-config.character-level-tips') }}
      </p>
      <EnchantCommonSetting
        v-if="setConfig"
        class="paper-surface w-full rounded-tr-sm! p-3 sm:p-5"
      />
    </div>
  </EnchantDollStepWrapper>
  <EnchantDollStepWrapper
    v-if="currentStep >= StepIds.Potential"
    :step-id="StepIds.Potential"
    :question="t('enchant-doll.equipment.original-potential.title')"
    :caption="t('enchant-doll.equipment.original-potential.caption')"
    :reply="
      equipmentState.autoFindPotentialMinimum
        ? t('enchant-doll.equipment.original-potential.auto-find-minimum')
        : t('enchant-doll.equipment.original-potential.answer', {
            value: currentEquipment.originalPotential,
          })
    "
    :send-label="t('enchant-doll.send')"
  >
    <div class="flex flex-col items-center gap-3">
      <PaperNumberField
        v-if="!equipmentState.autoFindPotentialMinimum"
        v-model:value="currentEquipment.originalPotential"
        class="w-full"
        unit="pt"
        :range="[1, 200]"
        :title="t('enchant-simulator.equipment-original-potential')"
      />
      <PaperChoice
        :selected="equipmentState.autoFindPotentialMinimum"
        @click="equipmentState.autoFindPotentialMinimum = !equipmentState.autoFindPotentialMinimum"
      >
        {{ t('enchant-doll.equipment.original-potential.auto-find-minimum') }}
      </PaperChoice>
    </div>
  </EnchantDollStepWrapper>
</template>
