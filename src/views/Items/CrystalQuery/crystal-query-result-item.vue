<script lang="ts" setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import type { BagCrystal, BagItemObtain } from '@/lib/Items/BagItem'

import CategoryQueryRow from '@/components/views/items/category-query-row.vue'
import QueryObtains from '@/components/views/items/query-obtains.vue'
import QueryRecipe from '@/components/views/items/query-recipe.vue'

import type { StatOption } from '@/components/views/items/setup'

interface Props {
  crystal: BagCrystal
  expanded: boolean
  preview: StatOption | null
}
interface Emits {
  (evt: 'toggle', open: boolean): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const { t } = useI18n()

const obtains = computed<BagItemObtain[]>(() =>
  props.crystal.obtains.filter(obtain => obtain.name || obtain.map)
)
</script>

<template>
  <CategoryQueryRow
    :item="crystal"
    :icon="crystal.crystalIconPath"
    :expanded="expanded"
    :preview="preview"
    @toggle="emit('toggle', $event)"
  >
    <template #summary>
      <span v-if="crystal.enhancerName" class="inline-flex items-center gap-1">
        <cy-icon icon="lucide:arrow-big-up" small class="text-gold" />
        {{ crystal.enhancerName }}
      </span>
    </template>
    <template #stats>
      <div v-if="crystal.enhancerName" class="text-muted mt-2 flex items-center gap-2 text-sm">
        <cy-icon icon="lucide:arrow-big-up" small class="text-gold" />
        {{ t('crystal-query.enhancer-prefix') }}
        <span class="text-primary-ink">{{ crystal.enhancerName }}</span>
      </div>
    </template>
    <div
      v-if="obtains.length || crystal.recipe"
      class="grid gap-3"
      :class="{ '@min-[34rem]:grid-cols-2': obtains.length && crystal.recipe }"
    >
      <section v-if="obtains.length">
        <h3 class="paper-title mb-1">
          {{ t('crystal-query.obtains') }}<span class="paper-rule" />
        </h3>
        <QueryObtains
          :obtains="obtains"
          :type-label="() => (crystal.recipe ? '' : t('crystal-query.obtain-prefix'))"
        />
      </section>
      <QueryRecipe v-if="crystal.recipe" namespace="common.item-query" :recipe="crystal.recipe" />
    </div>
  </CategoryQueryRow>
</template>
