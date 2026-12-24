<script lang="ts" setup>
import { type ComputedRef, computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import Grimoire from '@/shared/Grimoire'

import {
  AdditionalGear,
  BodyArmor,
  CharacterEquipment,
  MainWeapon,
  SpecialGear,
} from '@/lib/Character/CharacterEquipment'
import { BagCrystal } from '@/lib/Items/BagItem'

import PaperChoice from '@/components/ui/form/paper-choice.vue'
import PaperSearch from '@/components/ui/form/paper-search.vue'
import CharacterEquipmentDetailsSelectCrystalOption from './character-equipment-details-select-crystal-option.vue'

interface Props {
  equipment: CharacterEquipment
}

const props = defineProps<Props>()

const { t } = useI18n()

const searchText = ref('')
const showCrystalStats = ref(false)
const onlyshowLastCrystal = ref(true)

const allCrystalCategorys = (() => {
  const allCrystals = Grimoire.Items.crystals
  const categorys = Array(5)
    .fill(0)
    .map((_value, idx) => {
      return {
        id: idx,
        crystals: [] as BagCrystal[],
      }
    })
  allCrystals.forEach(crystal => {
    categorys[crystal.category].crystals.push(crystal)
  })
  return categorys
})()

const crystalCategoryAllCrystalEnhancers = new Map<number, Set<string>>()
allCrystalCategorys.forEach(category => {
  const enhancers = new Set<string>()
  category.crystals.forEach(crystal => {
    if (crystal.enhancerId) {
      enhancers.add(crystal.enhancerId)
    }
  })
  crystalCategoryAllCrystalEnhancers.set(category.id, enhancers)
})

const availableCrystalCategoryIds = computed(() => {
  if (props.equipment instanceof MainWeapon) {
    return [0, 4]
  }
  if (props.equipment instanceof BodyArmor) {
    return [1, 4]
  }
  if (props.equipment instanceof AdditionalGear) {
    return [2, 4]
  }
  if (props.equipment instanceof SpecialGear) {
    return [3, 4]
  }
  return [4]
})

const selectedCrystalIds = computed(() => {
  return props.equipment.crystals.map(crystal => crystal.id)
})
const checkCrystalSelected = (crystal: BagCrystal) => {
  return selectedCrystalIds.value.includes(crystal.id)
}

interface CategoryItem {
  id: number
  title: string
  crystals: BagCrystal[]
}

const getCrystalCategoryTitle = (categoryId: number): string => {
  switch (categoryId) {
    case 0:
      return t(`character-simulator.select-crystals.category-title.0`)
    case 1:
      return t(`character-simulator.select-crystals.category-title.1`)
    case 2:
      return t(`character-simulator.select-crystals.category-title.2`)
    case 3:
      return t(`character-simulator.select-crystals.category-title.3`)
    case 4:
      return t(`character-simulator.select-crystals.category-title.4`)
    default:
      return ''
  }
}

const currentCrystalCategorys: ComputedRef<CategoryItem[]> = computed(() => {
  const availableCategorys = allCrystalCategorys.filter(category =>
    availableCrystalCategoryIds.value.includes(category.id)
  )

  const text = searchText.value.toLowerCase()
  let resultCategoryItems: CategoryItem[]

  if (text !== '') {
    resultCategoryItems = availableCategorys.map(category => {
      const crystals = category.crystals.filter(crystal => {
        if (crystal.name.toLowerCase().includes(text)) {
          return true
        }
        return crystal
          .getRelatedCrystalsLists(category.crystals)
          .some(item => item.name.toLowerCase().includes(text))
      })

      return {
        id: category.id,
        title: getCrystalCategoryTitle(category.id),
        crystals,
      }
    })
  } else if (onlyshowLastCrystal.value) {
    resultCategoryItems = availableCategorys.map(category => {
      const categoryAllCrystalEnhancers = crystalCategoryAllCrystalEnhancers.get(category.id)!

      const crystals = category.crystals.filter(crystal => {
        if (checkCrystalSelected(crystal)) {
          return true
        }
        return crystal.stats.length > 1 && !categoryAllCrystalEnhancers.has(crystal.id)
      })

      return {
        id: category.id,
        title: getCrystalCategoryTitle(category.id),
        crystals,
      }
    })
  } else {
    resultCategoryItems = availableCategorys.map(category => {
      return {
        id: category.id,
        title: getCrystalCategoryTitle(category.id),
        crystals: category.crystals.slice(),
      }
    })
  }

  return resultCategoryItems.filter(category => category.crystals.length !== 0)
})

const toggleCrystal = (crystal: BagCrystal | null) => {
  if (!crystal) {
    return
  }
  if (checkCrystalSelected(crystal)) {
    props.equipment.removeCrystal(
      props.equipment.crystals.find(_crystal => _crystal.id === crystal.id)!
    )
  } else if (props.equipment.crystalCount < 2) {
    props.equipment.appendCrystal(crystal)
  }
}

const currentEquipmentRelatedCrystals = computed(() => {
  return props.equipment.crystals
    .map(crystal => crystal.origin.getRelatedCrystalsLists(Grimoire.Items.crystals))
    .flat()
})
</script>

<template>
  <div class="wd-lg:max-h-none flex max-h-[70dvh] min-h-0 grow flex-col gap-2">
    <div class="paper-tabs grid shrink-0 grid-cols-2">
      <button
        class="paper-action"
        :class="{ active: !onlyshowLastCrystal }"
        @click="onlyshowLastCrystal = false"
      >
        {{ t('character-simulator.select-crystals.filter-all-crystal') }}
      </button>
      <button
        class="paper-action"
        :class="{ active: onlyshowLastCrystal }"
        @click="onlyshowLastCrystal = true"
      >
        {{ t('character-simulator.select-crystals.filter-last-crystal') }}
      </button>
    </div>
    <PaperSearch
      v-model="searchText"
      class="shrink-0"
      :placeholder="t('character-simulator.select-crystals.search-placeholder')"
    />
    <PaperChoice
      :selected="showCrystalStats"
      class="shrink-0"
      @click="showCrystalStats = !showCrystalStats"
      >{{ t('character-simulator.select-crystals.show-crystal-stats') }}</PaperChoice
    >
    <div class="min-h-0 grow space-y-3 overflow-y-auto pr-2">
      <div v-for="category in currentCrystalCategorys" :key="category.id">
        <h3 class="paper-title my-2">{{ category.title }}<span class="paper-rule" /></h3>
        <CharacterEquipmentDetailsSelectCrystalOption
          v-for="option in category.crystals"
          :key="option.id"
          :crystal="option"
          :equipment-related-crystals="currentEquipmentRelatedCrystals"
          :selected="checkCrystalSelected(option)"
          :show-crystal-stats="showCrystalStats"
          @click="toggleCrystal(option)"
        />
      </div>
      <p v-if="!currentCrystalCategorys.length" class="text-muted p-3 text-sm">
        {{ t('common.tips.search-no-result') }}
      </p>
    </div>
  </div>
</template>
