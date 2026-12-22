<script lang="ts" setup>
import { useI18n } from 'vue-i18n'

import type { BagItemRecipe } from '@/lib/Items/BagItem'

interface Props {
  recipe: BagItemRecipe | null
  namespace: 'common.item-query' | 'consumable-query'
}

defineProps<Props>()

const { t } = useI18n()
const fields = ['item_level', 'item_difficulty', 'potential', 'set'] as const
</script>

<template>
  <section>
    <h3 class="sim-title mb-2">{{ t(`${namespace}.recipe.title`) }}<span class="sim-rule" /></h3>
    <p v-if="!recipe" class="text-sm text-(--sim-muted)">
      {{ t('common.item-query.recipe.no-data') }}
    </p>
    <template v-else>
      <div
        v-if="fields.some(field => recipe?.[field] !== undefined)"
        class="mb-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-(--sim-muted)"
      >
        <template v-for="field in fields" :key="field">
          <span v-if="recipe[field] !== undefined"
            >{{ t(`${namespace}.recipe.${field}`) }}
            <span class="text-primary-80">{{ recipe[field] }}</span></span
          >
        </template>
      </div>
      <div v-if="recipe.cost !== undefined" class="flex items-center gap-2">
        <cy-icon icon="lucide:coins" class="text-(--sim-gold)" />{{ t(`${namespace}.recipe.cost`) }}
        <span class="text-primary-80 ml-auto whitespace-nowrap">{{ recipe.cost }}s</span>
      </div>
      <div
        v-for="(material, index) in recipe.materials"
        :key="index"
        class="flex items-center gap-2"
      >
        <cy-icon icon="lucide:box" class="text-(--sim-muted)" />{{ material.name }}
        <span class="text-primary-80 ml-auto whitespace-nowrap">×{{ material.quantity }}</span>
      </div>
    </template>
  </section>
</template>
