<script lang="ts" setup>
import { useI18n } from 'vue-i18n'

import Grimoire from '@/shared/Grimoire'

import { EquipmentCrystal } from '@/lib/Character/CharacterEquipment'
import type { BagCrystal } from '@/lib/Items/BagItem'

import CategoryQuery from '@/components/views/items/category-query.vue'
import CrystalQueryResultItem from './crystal-query-result-item.vue'

defineOptions({ name: 'CrystalQuery' })

const { t } = useI18n()

const categories = ([0, 1, 2, 3, 4] as const).map(id => ({
  id,
  name: t(`crystal-query.crystal-category.categorys.${id}`),
}))
const crystals = Grimoire.Items.crystals.map(crystal => EquipmentCrystal.create(crystal))

const categoryCrystals = new Map<number, BagCrystal[]>(categories.map(({ id }) => [id, []]))
for (const crystal of crystals) {
  categoryCrystals.get(crystal.origin.category)?.push(crystal.origin)
}

function matchesRelated(crystal: EquipmentCrystal, text: string) {
  const category = categoryCrystals.get(crystal.origin.category)
  if (!category) {
    return false
  }

  return crystal.origin
    .getRelatedCrystalsLists(category)
    .some(item => item.name.toLowerCase().includes(text))
}
</script>

<template>
  <CategoryQuery
    namespace="crystal-query"
    :items="crystals"
    :categories="categories"
    :category-title="t('crystal-query.crystal-category.title')"
    :category-id="item => item.origin.category"
    :matches-name="matchesRelated"
  >
    <template #default="{ item, expanded, preview }">
      <CrystalQueryResultItem :crystal="item" :expanded="expanded" :preview="preview" />
    </template>
  </CategoryQuery>
</template>
