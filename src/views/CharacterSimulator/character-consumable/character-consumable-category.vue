<script lang="ts" setup>
import type { ConsumableItemsCategory } from '@/lib/Character/ConsumableBuild'

import CharacterConsumableItem from './character-consumable-item.vue'

interface Props {
  category: ConsumableItemsCategory
  detailVisible: boolean
}

defineProps<Props>()
</script>

<template>
  <section class="mt-3">
    <h3 class="paper-title py-1">{{ category.base.name }}<span class="paper-rule" /></h3>
    <CharacterConsumableItem
      v-for="item in category.items"
      :key="item.base.id"
      :item="item"
      :detail-visible="detailVisible"
    />
  </section>
</template>
