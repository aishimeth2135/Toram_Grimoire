<script lang="ts" setup>
import { useI18n } from 'vue-i18n'

import Grimoire from '@/shared/Grimoire'

import CategoryQuery from '@/components/views/items/category-query.vue'
import ConsumableQueryResultItem from './consumable-query-result-item.vue'

defineOptions({ name: 'ConsumableQuery' })

const { t } = useI18n()
const { categorys, allConsumables } = Grimoire.Items.consumablesRoot
</script>

<template>
  <CategoryQuery
    namespace="consumable-query"
    :items="allConsumables"
    :categories="categorys"
    :category-title="t('consumable-query.category.title')"
    :category-id="item => item.belongCategory.id"
  >
    <template #default="{ item, expanded, preview }">
      <ConsumableQueryResultItem :consumable="item" :expanded="expanded" :preview="preview" />
    </template>
  </CategoryQuery>
</template>
