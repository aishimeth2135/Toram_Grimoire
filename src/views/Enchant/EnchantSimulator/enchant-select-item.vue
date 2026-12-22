<template>
  <SimulatorPanel
    v-if="visible"
    :title="
      once
        ? t('enchant-simulator.step.select-one-stat-item')
        : t('enchant-simulator.step.select-multiple-stat-items')
    "
    @close="emit('close')"
  >
    <div class="sticky -top-4 z-10 -mt-4 bg-(--sim-paper) py-3">
      <SimulatorSearch
        v-model="query"
        class="enchant-stat-search"
        :placeholder="t('enchant-simulator.select-item.search')"
      />
    </div>
    <section v-for="category in filteredCategories" :key="category.origin.id" class="mb-3">
      <h3 class="sim-title">{{ t(categoryKeys[category.origin.id]) }}<span class="sim-rule" /></h3>
      <div class="grid grid-cols-[repeat(auto-fit,minmax(min(100%,13rem),1fr))] gap-x-2">
        <SimulatorChoice
          v-for="item in category.items"
          :key="item.id"
          :selected="includesItem(selectedItems, item)"
          :disabled="(category.origin.weaponOnly && !isWeapon) || includesItem(disabledItems, item)"
          @click="itemClick(item)"
        >
          {{ item.origin.statBase.title(item.type) }}
          <span class="ml-auto text-sm whitespace-nowrap text-(--sim-muted) tabular-nums"
            >{{ item.origin.getPotential(item.type, tmpEquipment) }} pt</span
          >
        </SimulatorChoice>
      </div>
    </section>
    <div v-if="!filteredCategories.length" class="py-4 text-center text-(--sim-muted)">
      <p>{{ t('enchant-simulator.select-item.no-match') }}</p>
      <button class="sim-action" @click="query = ''">{{ t('global.clear') }}</button>
    </div>
    <template #actions>
      <SimulatorChoice
        v-if="!forPositive"
        class="mr-auto"
        :selected="showNegativeSuggestedList"
        @click="showNegativeSuggestedList = !showNegativeSuggestedList"
      >
        {{ t('enchant-simulator.select-item.show-negative-suggested-list') }}
      </SimulatorChoice>
      <button class="sim-action sim-primary shrink-0" @click="emit('close')">
        {{ t('global.close') }}
      </button>
    </template>
  </SimulatorPanel>
</template>

<script lang="ts" setup>
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import Grimoire from '@/shared/Grimoire'

import { type StatNormalTypes, StatTypes } from '@/lib/Character/Stat'
import { EnchantCategory, EnchantEquipment, EnchantEquipmentTypes } from '@/lib/Enchant/Enchant'

import SimulatorChoice from '@/views/CharacterSimulator/common/simulator-choice.vue'
import SimulatorPanel from '@/views/CharacterSimulator/common/simulator-panel.vue'
import SimulatorSearch from '@/views/CharacterSimulator/common/simulator-search.vue'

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

const query = ref('')

const includesItem = (items: EnchantStatOptionBase[], item: EnchantStatOption) =>
  items.some(other => item.origin === other.origin && item.type === other.type)

const filteredCategories = computed<EnchantStatCategoryOption[]>(() => {
  const term = query.value.trim().toLowerCase()
  if (!term) {
    return validCategorys.value
  }

  return validCategorys.value
    .map(category => ({
      origin: category.origin,
      items: category.items.filter(item =>
        item.origin.statBase.title(item.type).toLowerCase().includes(term)
      ),
    }))
    .filter(category => category.items.length)
})

watch(
  () => props.visible,
  newValue => {
    if (newValue) {
      query.value = ''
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
