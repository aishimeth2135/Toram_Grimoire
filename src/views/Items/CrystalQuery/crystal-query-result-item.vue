<template>
  <CardRow :selected="detailVisible">
    <div
      class="sticky top-0 z-1 min-w-max"
      :class="{ 'bg-white': detailVisible }"
      @click="detailVisible = !detailVisible"
    >
      <cy-list-item>
        <div
          class="flex w-40 shrink-0 items-center py-0.5"
          :class="detailVisible ? 'text-red-70' : 'text-primary-90'"
        >
          <cy-icon :icon="crystal.crystalIconPath" class="mr-1.5" />
          {{ crystal.name }}
        </div>
        <div v-if="previewMode === 'default'" class="text-cyan-60 flex items-center text-sm">
          <template v-if="crystal.origin.enhancerName">
            <cy-icon icon="lucide:arrow-big-up" small class="text-cyan-60 mr-2" />
            <cy-icon :icon="crystal.origin.crystalBaseIconPath" small class="mr-1" />
            {{ crystal.origin.enhancerName }}
          </template>
        </div>
        <div v-if="previewMode === 'current-mode' && previewStats.length > 0">
          <div v-for="(stat, index) in previewStats" :key="index">
            <ShowStat :stat="stat" :negative-value="stat.value < 0" type="preview" />
          </div>
        </div>
      </cy-list-item>
    </div>
    <cy-transition>
      <div v-if="detailVisible" class="max-w-full bg-white pr-4 pb-3 pl-5">
        <div class="pl-0.5">
          <ShowStat
            v-for="(stat, index) in crystal.stats"
            :key="index"
            :stat="stat"
            :negative-value="stat.value < 0"
          />
        </div>
        <div v-if="validObtains.length > 0" class="mt-3 gap-y-2">
          <div v-for="(obtain, idx) in validObtains" :key="idx" class="flex items-center text-sm">
            <cy-icon class="text-gray-40" icon="mdi:treasure-chest-outline" small />
            <span class="text-gray-40 ml-1">
              {{ t('crystal-query.obtain-prefix') }}
            </span>
            <span v-if="obtain.name" class="text-primary-60 ml-2">
              {{ obtain.name }}
            </span>
            <span v-if="obtain.nameSuffix" class="text-primary-40 ml-1">
              {{ obtain.nameSuffix }}
            </span>
            <template v-if="obtain.map">
              <cy-icon icon="lucide:map" small class="text-orange-30 ml-3" />
              <span class="text-orange-60 ml-1">{{ obtain.map }}</span>
            </template>
          </div>
        </div>
        <div v-if="crystal.origin.recipe" class="mt-3 text-sm">
          <div class="text-gray-40 flex items-center gap-1">
            <cy-icon icon="lucide:hammer" small />
            {{ t('item-query.equipment-detail.content-titles.recipe') }}
          </div>
          <div v-for="field in recipeFields" :key="field.key" class="text-primary-60 pl-4">
            {{ t(recipeLabelKeys[field.label]) }} {{ field.value }}
          </div>
          <div
            v-for="(material, index) in crystal.origin.recipe.materials"
            :key="index"
            class="text-primary-60 pl-4"
          >
            {{ material.name }} × {{ material.quantity }}
          </div>
        </div>
        <div v-if="crystal.origin.enhancerName" class="mt-2 flex items-center">
          <cy-icon class="text-cyan-60" icon="lucide:arrow-big-up" small />
          <span class="ml-1 text-sm text-cyan-50">
            {{ t('crystal-query.enhancer-prefix') }}
          </span>
          <span class="text-cyan-60 ml-2 flex items-center text-sm">
            <cy-icon :icon="crystal.origin.crystalBaseIconPath" small class="mr-1" />
            {{ crystal.origin.enhancerName }}
          </span>
        </div>
      </div>
    </cy-transition>
  </CardRow>
</template>

<script lang="ts" setup>
import { computed, ref, watchEffect } from 'vue'
import { useI18n } from 'vue-i18n'

import { EquipmentCrystal } from '@/lib/Character/CharacterEquipment'

import CardRow from '@/components/card/card-row.vue'
import ShowStat from '@/components/common/show-stat.vue'

import { type PreviewMode, type StatOptionItem } from './setup'

const recipeLabelKeys = {
  'item-level': 'item-query.equipment-detail.recipe.item-level',
  'item-difficulty': 'item-query.equipment-detail.recipe.item-difficulty',
  'base-potential': 'item-query.equipment-detail.recipe.base-potential',
  'spina': 'item-query.equipment-detail.recipe.spina',
} as const satisfies {
  [
    K in 'item-level' | 'item-difficulty' | 'base-potential' | 'spina'
  ]: `item-query.equipment-detail.recipe.${K}`
}

interface Props {
  crystal: EquipmentCrystal
  detailVisibleDefault: boolean
  previewStat: StatOptionItem | null
  previewMode: PreviewMode
}

const props = defineProps<Props>()

const { t } = useI18n()

const detailVisible = ref(false)

const previewStats = computed(() => {
  if (!props.previewStat) {
    return []
  }
  const preview = props.previewStat
  return props.crystal.stats
    .filter(stat => stat.base === preview.origin && stat.type === preview.type)
    .sort((stat1, stat2) => stat2.value - stat1.value)
})

const validObtains = computed(() => {
  return props.crystal.origin.obtains.filter(obtain => obtain.name || obtain.map)
})

const recipeFields = computed(() => {
  const recipe = props.crystal.origin.recipe
  if (!recipe) {
    return []
  }
  return (
    [
      ['item_level', 'item-level'],
      ['item_difficulty', 'item-difficulty'],
      ['potential', 'base-potential'],
      ['cost', 'spina'],
    ] as const
  ).flatMap(([key, label]) =>
    recipe[key] === undefined ? [] : [{ key, label, value: recipe[key] }]
  )
})

watchEffect(() => {
  detailVisible.value = props.detailVisibleDefault
})
</script>
