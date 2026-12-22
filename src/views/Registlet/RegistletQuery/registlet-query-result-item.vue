<script lang="ts" setup>
import { useI18n } from 'vue-i18n'

import { type RegistletItemBase, registletCategoryKeys } from '@/lib/Registlet/RegistletItem'

import RegistletCaption from '@/components/common/registlet-caption.vue'
import QueryRow from '@/views/Items/common/query-row.vue'

import { useRegistletQueryState } from './setup'

interface Props {
  item: RegistletItemBase
}

defineProps<Props>()

const { t } = useI18n()

const { registletQueryState: state } = useRegistletQueryState()
</script>

<template>
  <QueryRow :name="item.name" icon="lucide:blend" :expanded="state.itemDefaultVisible">
    <template #summary>
      <template v-if="state.displayMode === 'category'">
        {{ t(registletCategoryKeys[item.category.id]) }}
      </template>
      <span v-else-if="item.obtainLevels.length" class="flex flex-wrap justify-end gap-x-2">
        <span v-for="level in item.obtainLevels" :key="level" class="whitespace-nowrap">{{
          level
        }}</span>
      </span>
      <template v-else>{{ t('registlet-query.detail.obtain-levels-all') }}</template>
    </template>
    <RegistletCaption
      :registlet-item="item"
      rows-class="space-y-1 [&_.text-primary-40]:text-(--sim-muted) [&_.text-primary-50]:text-primary-80"
    />
    <dl
      class="flex flex-wrap gap-x-6 gap-y-2 border-t border-(--sim-line) pt-2 text-sm text-(--sim-muted)"
    >
      <div v-if="state.displayMode === 'obtain-level'" class="flex items-baseline gap-2">
        <dt>{{ t('registlet-query.display-mode.category') }}</dt>
        <dd class="text-primary-80 text-base">{{ t(registletCategoryKeys[item.category.id]) }}</dd>
      </div>
      <div v-else class="flex min-w-0 items-baseline gap-2">
        <dt class="shrink-0">{{ t('registlet-query.detail.obtain-levels') }}</dt>
        <dd class="text-primary-80 flex flex-wrap gap-x-2 text-base">
          <span v-for="level in item.obtainLevels" :key="level" class="whitespace-nowrap">{{
            level
          }}</span>
          <template v-if="!item.obtainLevels.length">{{
            t('registlet-query.detail.obtain-levels-all')
          }}</template>
        </dd>
      </div>
      <div class="flex items-baseline gap-2">
        <dt>{{ t('registlet-query.detail.max-level') }}</dt>
        <dd class="text-primary-80 text-base">{{ item.maxLevel }}</dd>
      </div>
      <div class="flex items-baseline gap-2">
        <dt>{{ t('registlet-query.detail.powder-cost') }}</dt>
        <dd class="text-primary-80 text-base whitespace-nowrap">
          {{ item.powderCost }}
          <span v-if="item.powderCostAdditional !== null" class="text-sm text-(--sim-muted)"
            >({{ item.powderCostAdditional }})</span
          >
        </dd>
      </div>
    </dl>
  </QueryRow>
</template>
