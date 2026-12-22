<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import Grimoire from '@/shared/Grimoire'

import type { ConsumableBuild } from '@/lib/Character/ConsumableBuild'
import type { BagConsumable } from '@/lib/Items/BagItem'

import CommonSearchableItems from '../common/common-searchable-items.vue'
import ConsumableCaption from './consumable-caption.vue'

interface Props {
  consumableBuild: ConsumableBuild
}

interface ConsumableOption {
  id: string
  name: string
  categoryId: string
  categoryName: string
  base: BagConsumable
}

const props = defineProps<Props>()

const { t } = useI18n()

const searchText = ref('')
const detailVisibleItemIds = ref(new Set<string>())

const consumableOptions: ConsumableOption[] = Grimoire.Items.consumablesRoot.categorys.flatMap(
  category =>
    category.obtainCategorys.flatMap(obtainCategory =>
      obtainCategory.consumables
        .filter(consumable => consumable.stats.length > 0)
        .map(consumable => ({
          id: consumable.id,
          name: consumable.name,
          categoryId: category.id,
          categoryName: category.name,
          base: consumable,
        }))
    )
)

const searchResults = computed(() => {
  if (!searchText.value) {
    return consumableOptions
  }
  return consumableOptions.filter(item => item.name.includes(searchText.value))
})

const selectedItemIds = computed(() => props.consumableBuild.items.map(item => item.base.id))

const toggleItem = (item: ConsumableOption) => {
  props.consumableBuild.toggleItem(item.base)
}

const toggleDetailVisible = (itemId: string) => {
  if (detailVisibleItemIds.value.has(itemId)) {
    detailVisibleItemIds.value.delete(itemId)
  } else {
    detailVisibleItemIds.value.add(itemId)
  }
}
</script>

<template>
  <div class="flex max-h-128 flex-col">
    <CommonSearchableItems
      v-model:search-text="searchText"
      class="max-w-none!"
      :placeholder="t('global.search')"
      :items="searchResults"
      :selected-item-ids="selectedItemIds"
      group-by="categoryId"
      @select-item="toggleItem"
    >
      <template #group="{ item }">
        {{ item.categoryName }}
      </template>
      <template #item="{ item }">
        <div class="min-w-0 grow">
          <div class="flex items-center">
            <div>{{ item.name }}</div>
            <span
              v-if="selectedItemIds.includes(item.id)"
              class="ml-2 shrink-0 text-sm text-(--sim-positive)"
              >{{ t('character-simulator.workbench.added') }}</span
            >
            <cy-button-icon
              :icon="
                detailVisibleItemIds.has(item.id)
                  ? 'lucide:circle-chevron-up'
                  : 'lucide:circle-chevron-down'
              "
              class="ml-auto"
              @click.stop="toggleDetailVisible(item.id)"
            />
          </div>
          <ConsumableCaption
            v-if="detailVisibleItemIds.has(item.id)"
            :consumable="item.base"
            class="text-gray-60 mt-1 text-sm"
          />
        </div>
      </template>
    </CommonSearchableItems>
  </div>
</template>
