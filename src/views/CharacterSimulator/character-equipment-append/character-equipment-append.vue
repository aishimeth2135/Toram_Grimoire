<script lang="ts" setup>
import { type Ref, ref, useTemplateRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'

import { usePageControl } from '@/shared/composables/PageControl'
import { useToggleList } from '@/shared/composables/State'

import { CharacterEquipment, EquipmentTypes } from '@/lib/Character/CharacterEquipment'
import { BagEquipment } from '@/lib/Items/BagItem'

import BrowseEquipmentTypeFilter from '../browse-equipments/browse-equipment-type-filter.vue'
import { useEquipmentsDisplayedItems } from '../browse-equipments/setup'
import PaperMenu from '@/components/ui/overlay/paper-menu.vue'
import PaperPagination from '@/components/ui/paper-pagination.vue'
import PaperSearch from '@/components/ui/form/paper-search.vue'
import PaperWorkspace from '@/components/ui/overlay/paper-workspace.vue'
import CharacterEquipmentAppendItem from './character-equipment-append-item.vue'

import { EquipmentSearchMode, useEquipmentsSearch } from './setup'

interface Props {
  visible: boolean
}
interface Emits {
  (evt: 'update:visible', value: boolean): void
}

defineProps<Props>()
const emit = defineEmits<Emits>()

const { t } = useI18n()

const { allTypes } = useEquipmentsDisplayedItems()

const selectedEquipmentTypes = ref<EquipmentTypes[]>(allTypes.slice())

const {
  currentMode,
  normalSearchText,
  statSearchText,
  selectedStatOption,
  statOptionsSearchResults,
  searchResults,
  statModePreviewStatMap,
  sortByValue,
} = useEquipmentsSearch(selectedEquipmentTypes)

const { currentItems, page, maxPage } = usePageControl({
  items: searchResults,
  step: 30,
})

const results = useTemplateRef('results')

watch([page, searchResults], () => {
  results.value?.scrollTo({ top: 0 })
})

const appendedEquipments = ref([]) as Ref<CharacterEquipment[]>

const { toggleItem: toggleAppendedEquipments } = useToggleList(appendedEquipments)

const appendBagEquipment = (equip: BagEquipment) => {
  toggleAppendedEquipments(CharacterEquipment.fromOriginEquipment(equip))
}

const characterStore = useCharacterStore()

const submitSelectedEquipments = () => {
  if (!characterStore.appendEquipments(appendedEquipments.value)) {
    return
  }
  appendedEquipments.value = []
  emit('update:visible', false)
}
</script>

<template>
  <PaperWorkspace
    v-if="visible"
    :title="t('character-simulator.append-equipments.title')"
    @close="emit('update:visible', false)"
  >
    <template #actions>
      <button
        class="paper-action paper-action-primary"
        :disabled="!appendedEquipments.length"
        @click="submitSelectedEquipments"
      >
        {{ t('global.confirm') }} {{ appendedEquipments.length }}
      </button>
    </template>
    <div
      class="wd:grid wd:grid-cols-[minmax(0,1fr)_minmax(16rem,34%)] wd:grid-rows-1 mx-auto flex h-full max-w-5xl flex-col gap-3"
    >
      <section class="paper-surface flex min-h-0 min-w-0 grow flex-col overflow-hidden">
        <div class="border-line shrink-0 space-y-2 border-b p-2">
          <div class="paper-tabs grid grid-cols-2">
            <button
              class="paper-action"
              :class="{ active: currentMode === EquipmentSearchMode.Normal }"
              @click="currentMode = EquipmentSearchMode.Normal"
            >
              {{ t('character-simulator.browse-equipments.by-name') }}
            </button>
            <button
              class="paper-action"
              :class="{ active: currentMode === EquipmentSearchMode.Stat }"
              @click="currentMode = EquipmentSearchMode.Stat"
            >
              {{ t('character-simulator.browse-equipments.by-stat') }}
            </button>
          </div>
          <div class="flex items-center gap-1">
            <PaperSearch
              v-if="currentMode === EquipmentSearchMode.Normal"
              v-model="normalSearchText"
              class="grow"
              :placeholder="t('character-simulator.append-equipments.search-equipment-placeholder')"
            />
            <PaperMenu
              v-else
              class="min-w-0 grow"
              :title="t('character-simulator.browse-equipments.by-stat')"
            >
              <template #trigger>
                <button
                  class="paper-action border-line bg-paper w-full justify-between! border text-left"
                >
                  <cy-icon icon="lucide:list-filter" class="shrink-0" />
                  <span class="grow">
                    {{
                      selectedStatOption?.text ??
                      t('character-simulator.append-equipments.search-stat-tips')
                    }}
                  </span>
                  <cy-icon icon="lucide:chevron-down" class="shrink-0" />
                </button>
              </template>
              <template #default="{ hide }">
                <PaperSearch
                  v-model="statSearchText"
                  class="sticky top-0 z-1"
                  :placeholder="t('character-simulator.browse-equipments.stat-search')"
                />
                <button
                  v-for="item in statOptionsSearchResults"
                  :key="item.id"
                  class="paper-action w-full justify-start! text-left"
                  :class="{ active: selectedStatOption === item }"
                  @click="((selectedStatOption = item), hide())"
                >
                  {{ item.text }}<cy-icon v-if="selectedStatOption === item" icon="lucide:check" />
                </button>
                <p v-if="!statOptionsSearchResults.length" class="text-muted p-3">
                  {{ t('character-simulator.main-tips.no-result') }}
                </p>
              </template>
            </PaperMenu>
            <BrowseEquipmentTypeFilter v-model="selectedEquipmentTypes" :defaults="allTypes" />
            <button
              class="paper-action w-11 shrink-0"
              :title="t('character-simulator.browse-equipments.sort-value')"
              :class="{ active: sortByValue }"
              @click="sortByValue = !sortByValue"
            >
              <cy-icon icon="lucide:arrow-down-wide-narrow" />
            </button>
          </div>
        </div>
        <div ref="results" class="min-h-0 grow overflow-y-auto overscroll-contain">
          <CharacterEquipmentAppendItem
            v-for="result in currentItems"
            :key="result.id"
            :equipment="result"
            :preview-stat="statModePreviewStatMap.get(result) ?? null"
            @submit="appendBagEquipment"
          />
          <p v-if="!currentItems.length" class="text-muted p-6 text-center text-sm">
            {{
              currentMode === EquipmentSearchMode.Stat && !selectedStatOption
                ? t('character-simulator.append-equipments.search-stat-tips')
                : t('character-simulator.browse-equipments.serach-no-equipment-tips')
            }}
          </p>
        </div>
        <PaperPagination
          v-if="maxPage > 1"
          v-model:value="page"
          class="border-line shrink-0 border-t py-1"
          :max-page="maxPage"
        />
      </section>
      <section
        class="paper-surface wd:max-h-full flex max-h-[28%] shrink-0 flex-col overflow-hidden"
      >
        <h2 class="paper-title m-3 flex-none!">
          {{
            t('character-simulator.browse-equipments.selected-count', {
              num: appendedEquipments.length,
            })
          }}<span class="paper-rule" />
        </h2>
        <div class="min-h-0 overflow-y-auto overscroll-contain px-2 pb-2">
          <button
            v-for="equip in appendedEquipments"
            :key="equip.id"
            class="hover:bg-primary-tint border-line flex min-h-11 w-full cursor-pointer items-center gap-2 border-t px-2 text-left"
            @click="toggleAppendedEquipments(equip)"
          >
            <cy-icon
              :icon="equip.origin?.unknownCategory ? 'lucide:star' : equip.getCategoryImagePath()"
            />
            <span class="min-w-0 grow wrap-anywhere">{{ equip.name }}</span>
            <cy-icon icon="lucide:x" class="text-primary-mark" />
          </button>
          <p v-if="!appendedEquipments.length" class="text-muted px-2 pb-1 text-sm">
            {{ t('character-simulator.append-equipments.selected-equipments-default-tips') }}
          </p>
        </div>
      </section>
    </div>
  </PaperWorkspace>
</template>
