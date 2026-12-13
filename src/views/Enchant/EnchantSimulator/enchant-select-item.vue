<template>
  <cy-modal :visible="visible" footer @close="$emit('close')">
    <template #title>
      <div v-if="once" class="gap-icon text-blue-60 inline-flex items-center">
        <cy-icon icon="lucide:list" class="text-blue-60" />
        {{ t('enchant-simulator.step.select-one-stat-item') }}
      </div>
      <div v-else class="gap-icon text-orange-60 inline-flex items-center">
        <cy-icon icon="lucide:list" class="text-orange-60" />
        {{ t('enchant-simulator.step.select-multiple-stat-items') }}
      </div>
    </template>
    <div v-for="category in validCategorys" :key="category.origin.id" class="relative mb-2 p-1">
      <div
        v-if="category.origin.weaponOnly && !isWeapon"
        class="z-1 absolute left-0 top-0 size-full cursor-not-allowed bg-white opacity-50"
      />
      <div class="gap-icon text-fuchsia-60 inline-flex w-full items-center text-sm">
        <cy-icon small class="text-primary-30" />
        {{ t(categoryKeys[category.origin.id]) }}
      </div>
      <div>
        <cy-button-check
          v-for="item in category.items"
          :key="item.id"
          :selected="
            selectedItems.some(_item => item.origin === _item.origin && item.type === _item.type)
          "
          :disabled="
            disabledItems.some(_item => item.origin === _item.origin && item.type === _item.type)
          "
          @click="itemClick(item)"
        >
          <span>
            {{ item.origin.statBase.title(item.type) }}
          </span>
          <span class="text-primary-30 ml-2 text-sm">
            {{ item.origin.getPotential(item.type, tmpEquipment) + 'pt' }}
          </span>
        </cy-button-check>
      </div>
    </div>
    <template #footer-actions>
      <cy-button-toggle
        v-if="!forPositive"
        v-model:selected="showNegativeSuggestedList"
        class="mr-auto"
      >
        {{ t('enchant-simulator.select-item.show-negative-suggested-list') }}
      </cy-button-toggle>
    </template>
  </cy-modal>
</template>

<script lang="ts" setup>
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import Grimoire from '@/shared/Grimoire'

import { type StatNormalTypes, StatTypes } from '@/lib/Character/Stat'
import { EnchantCategory, EnchantEquipment, EnchantEquipmentTypes } from '@/lib/Enchant/Enchant'

import type { EnchantStatOptionBase } from './setup'

const categoryKeys = {
  'attributes': 'enchant-simulator.category.attributes',
  'hp-mp': 'enchant-simulator.category.hp-mp',
  'attack': 'enchant-simulator.category.attack',
  'defense': 'enchant-simulator.category.defense',
  'accuracy': 'enchant-simulator.category.accuracy',
  'dodge': 'enchant-simulator.category.dodge',
  'speed': 'enchant-simulator.category.speed',
  'critical': 'enchant-simulator.category.critical',
  'element': 'enchant-simulator.category.element',
  'special': 'enchant-simulator.category.special',
  'element-awakening': 'enchant-simulator.category.element-awakening',
} as const satisfies { [K in EnchantCategory['id']]: `enchant-simulator.category.${K}` }

interface Props {
  visible: boolean
  isWeapon: boolean
  selectedItems: EnchantStatOptionBase[]
  disabledItems?: EnchantStatOptionBase[]
  once?: boolean
  forPositive?: boolean
  defaultNegative?: boolean
}
interface Emits {
  (evt: 'close'): void
  (evt: 'select-item', item: EnchantStatOption): void
}

const props = withDefaults(defineProps<Props>(), {
  once: false,
  forPositive: false,
  defaultNegative: false,
  disabledItems: () => [],
})
const emit = defineEmits<Emits>()

const { t } = useI18n()

interface EnchantStatCategoryOption {
  origin: EnchantCategory
  items: EnchantStatOption[]
}

interface EnchantStatOption extends EnchantStatOptionBase {
  id: string
}

const categorys = (() => {
  const types = [StatTypes.Constant, StatTypes.Multiplier] as StatNormalTypes[]
  const originalCategorys = Grimoire.Enchant.categorys

  return originalCategorys.map(category => {
    const items: EnchantStatOption[] = []
    category.items.forEach(item => {
      types.forEach(type => {
        if (type === StatTypes.Multiplier && !item.statBase.hasMultiplier) {
          return
        }
        items.push({
          id: item.statBase.getStatId(type),
          type: type,
          origin: item,
        })
      })
    })
    return {
      origin: category,
      items,
    }
  })
})()

const showNegativeSuggestedList = ref(false)

const tmpEquipment = computed(() => {
  const equip = EnchantEquipment.create()
  if (!props.isWeapon) {
    equip.fieldType = EnchantEquipmentTypes.BodyArmor
  }
  return equip
})

const negativeSuggestedList = computed(() => {
  if (props.isWeapon) {
    return ['def', 'mdef', 'dodge', 'natural_hp_regen', 'natural_mp_regen']
  }
  return ['atk', 'matk', 'physical_pierce', 'magic_pierce', 'accuracy']
})

const validCategorys = computed(() => {
  if (!showNegativeSuggestedList.value) {
    return categorys
  }
  const resultCategorys: EnchantStatCategoryOption[] = []
  categorys.forEach(category => {
    const newItems = category.items.filter(item =>
      negativeSuggestedList.value.includes(item.origin.statBase.baseId)
    )
    if (newItems.length > 0) {
      resultCategorys.push({
        origin: category.origin,
        items: newItems,
      })
    }
  })
  return resultCategorys
})

watch(
  () => props.visible,
  newValue => {
    if (newValue) {
      showNegativeSuggestedList.value = props.defaultNegative
    }
  }
)

const itemClick = (item: EnchantStatOption) => {
  emit('select-item', item)
  if (props.once) {
    emit('close')
  }
}
</script>
