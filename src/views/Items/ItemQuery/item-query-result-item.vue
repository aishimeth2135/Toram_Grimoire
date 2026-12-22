<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import { useToggle } from '@/shared/composables/State'

import { CharacterEquipment, EquipmentKinds } from '@/lib/Character/CharacterEquipment'
import type { StatRestriction } from '@/lib/Character/Stat'
import { type BagItemObtain, getObtainTypeKey } from '@/lib/Items/BagItem'

import ShowStat from '@/components/views/stat/show-stat.vue'

import QueryObtains from '@/components/views/items/query-obtains.vue'

import { useDyeSearchMode } from './modes/dye'
import { useStatSearchMode } from './modes/stat'
import { findObtainByDye, findStat, useItemQueryState } from './setup'

interface Props {
  equipment: CharacterEquipment
}

const props = defineProps<Props>()

const { state } = useItemQueryState()
const statMode = useStatSearchMode()
const dyeMode = useDyeSearchMode()

const { t } = useI18n()

const detailVisible = ref(false)
const toggleDetailVisible = useToggle(detailVisible)

const originEquipment = computed(() => props.equipment.origin!)

const obtainSummary = computed(() => {
  const keys = new Set(originEquipment.value.obtains.map(item => getObtainTypeKey(item.type)))
  if (keys.size > 2) {
    return t('item-query.equipment-detail.multiple-obtains')
  }

  return (
    Array.from(keys, key => t(key)).join(t('global.split-string')) || t(getObtainTypeKey(undefined))
  )
})

const isDrop = computed(() => {
  const first = originEquipment.value.obtains[0]
  return first?.type === 'mobs' || first?.type === 'boss' || first?.type === 'mini_boss'
})

const previewStats = computed<StatRestriction[] | null>(() => {
  const currentStats = statMode.state.currentStats
  if (state.currentMode !== 'stat' || currentStats.length === 0) {
    return null
  }
  return currentStats
    .map(stat => findStat(stat, props.equipment.stats))
    .filter(stat => stat !== undefined)
})

const smithObtains = computed<BagItemObtain[]>(() =>
  originEquipment.value.obtains.filter(item => item.type === 'smith')
)

const visibleObtains = computed<BagItemObtain[]>(() =>
  detailVisible.value
    ? originEquipment.value.obtains.filter(item => item.type !== 'smith')
    : findObtainByDye(dyeMode.state.searchText, props.equipment)
)

const recipe = computed(() => originEquipment.value.recipe)

const showBasic = computed(
  () =>
    state.currentMode === 'normal' ||
    state.currentMode === 'dye' ||
    state.displayMode === 'current-mode'
)
</script>

<template>
  <article class="last:rounded-b-[14px]" :class="{ 'bg-primary-5/50': detailVisible }">
    <button
      type="button"
      class="hover:bg-primary-5 flex min-h-14 w-full cursor-pointer items-center gap-2 px-3 py-2 text-left sm:gap-3 sm:px-4"
      :class="{ 'bg-primary-5 shadow-[inset_3px_0_var(--app-primary-60)]': detailVisible }"
      @click="toggleDetailVisible"
    >
      <cy-icon
        :icon="
          equipment.is(EquipmentKinds.Avatar)
            ? equipment.categoryIcon
            : equipment.getCategoryImagePath()
        "
        width="1.5rem"
      />
      <span class="min-w-0 flex-1">
        {{ equipment.name }}
        <span v-if="isDrop" class="ml-1 @min-[38rem]:hidden">
          <cy-icon icon="lucide:package" class="text-(--sim-gold)" small />
        </span>
      </span>
      <span class="hidden w-36 shrink-0 text-sm text-(--sim-muted) @min-[38rem]:block">
        {{ obtainSummary }}
      </span>
      <div class="max-w-[46%] text-right text-sm sm:w-44">
        <div v-if="showBasic" class="flex flex-wrap items-center justify-end gap-x-2">
          <template v-if="equipment.is(EquipmentKinds.Weapon)">
            <span class="whitespace-nowrap text-(--sim-muted)">
              ATK<span class="text-primary-80 ml-2 text-base">{{ equipment.basicValue }}</span>
            </span>
            <span class="text-blue-70 w-10 leading-6 whitespace-nowrap">
              {{ equipment.stability }}%
            </span>
          </template>
          <span
            v-else-if="equipment.is(EquipmentKinds.Armor)"
            class="whitespace-nowrap text-(--sim-muted)"
          >
            DEF<span class="text-primary-80 ml-2 text-base">{{ equipment.basicValue }}</span>
          </span>
        </div>
        <template v-else-if="previewStats">
          <ShowStat
            v-for="stat in previewStats"
            :key="stat.statId"
            :stat="stat"
            :negative-value="stat.value < 0"
            type="preview"
          />
        </template>
        <span v-else-if="state.currentMode === 'item-level' && recipe" class="text-(--sim-muted)">
          {{ t('item-query.equipment-detail.recipe.item-level') }}
          <span class="text-primary-80 text-base">{{ recipe.item_level }}</span>
        </span>
      </div>
      <cy-icon
        :icon="detailVisible ? 'lucide:chevron-up' : 'lucide:chevron-down'"
        :class="detailVisible ? 'text-primary-80' : 'text-(--sim-muted)'"
      />
    </button>
    <div v-if="detailVisible || state.currentMode === 'dye'" class="px-3 pb-3 sm:px-4">
      <template v-if="detailVisible">
        <p
          v-if="originEquipment.extra?.caption"
          class="flex items-start gap-2 pt-2 text-sm text-(--sim-loss)"
        >
          <cy-icon icon="lucide:info" small />{{ originEquipment.extra.caption }}
        </p>
        <section class="py-3">
          <h3 class="sim-title mb-2">
            {{ t('item-query.equipment-detail.content-titles.stats') }}<span class="sim-rule" />
          </h3>
          <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-(--sim-muted)">
            <span>{{ originEquipment.unknownCategory || equipment.typeText }}</span>
            <template v-if="equipment.is(EquipmentKinds.Weapon)">
              <span>
                ATK<span class="text-primary-80">{{ equipment.basicValue }}</span>
              </span>
              <span>
                {{ t('item-query.equipment-detail.stability') }}
                <span class="text-blue-70">{{ equipment.stability }}%</span>
              </span>
            </template>
            <span v-else-if="equipment.is(EquipmentKinds.Armor)"
              >DEF <span class="text-primary-80">{{ equipment.basicValue }}</span></span
            >
          </div>
          <div v-if="equipment.stats.length" class="mt-2 flex flex-wrap gap-y-1">
            <ShowStat
              v-for="stat in equipment.stats"
              :key="stat.statId"
              :stat="stat"
              :negative-value="stat.value < 0"
              class="max-w-full"
            />
          </div>
          <p v-else class="mt-2 text-sm text-(--sim-muted)">
            {{ t('item-query.equipment-detail.no-any-stat-tips') }}
          </p>
        </section>
        <div
          v-if="smithObtains.length || recipe"
          class="grid gap-4 pb-3"
          :class="{ '@min-[34rem]:grid-cols-2': smithObtains.length }"
        >
          <section v-if="smithObtains.length">
            <h3 class="sim-title mb-2">
              {{ t('item-query.equipment-detail.content-titles.production')
              }}<span class="sim-rule" />
            </h3>
            <QueryObtains
              :smith-label="t('item-query.equipment-detail.production-equipment')"
              :obtains="smithObtains"
            />
          </section>
          <section>
            <h3 class="sim-title mb-2">
              {{ t('item-query.equipment-detail.content-titles.recipe') }}<span class="sim-rule" />
            </h3>
            <template v-if="recipe">
              <div
                v-if="recipe.item_level || recipe.item_difficulty || recipe.potential"
                class="mb-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-(--sim-muted)"
              >
                <span
                  >{{ t('item-query.equipment-detail.recipe.item-level') }}
                  <span class="text-primary-80">{{ recipe.item_level || '?' }}</span></span
                >
                <span
                  >{{ t('item-query.equipment-detail.recipe.item-difficulty') }}
                  <span class="text-primary-80">{{ recipe.item_difficulty || '?' }}</span></span
                >
                <span
                  >{{ t('item-query.equipment-detail.recipe.base-potential') }}
                  <span class="text-primary-80">{{ recipe.potential || '?' }}</span></span
                >
              </div>
              <div v-if="recipe.cost" class="flex items-center gap-2">
                <cy-icon icon="lucide:coins" class="text-(--sim-gold)" />{{
                  t('item-query.equipment-detail.recipe.spina')
                }}
                <span class="text-primary-80 ml-auto whitespace-nowrap">{{ recipe.cost }}s</span>
              </div>
              <div
                v-for="material in recipe.materials"
                :key="material.name"
                class="flex items-center gap-2"
              >
                <cy-icon icon="lucide:box" class="text-(--sim-muted)" />{{ material.name }}
                <span class="text-primary-80 ml-auto whitespace-nowrap"
                  >×{{ material.quantity }}</span
                >
              </div>
            </template>
            <p v-else class="text-sm text-(--sim-muted)">
              {{ t('item-query.equipment-detail.recipe.no-data') }}
            </p>
          </section>
        </div>
      </template>
      <section v-if="visibleObtains.length || !originEquipment.obtains.length">
        <h3 v-if="detailVisible" class="sim-title mb-1">
          {{ t('item-query.equipment-detail.content-titles.obtains') }}<span class="sim-rule" />
        </h3>
        <QueryObtains
          v-if="visibleObtains.length"
          :smith-label="t('item-query.equipment-detail.production-equipment')"
          :obtains="visibleObtains"
          :class="{ 'ml-2 border-l-2 border-(--sim-rule) pl-3': !detailVisible }"
        />
        <p v-else class="text-sm text-(--sim-muted)">
          {{ t('item-query.equipment-detail.no-any-obtain-tips') }}
        </p>
      </section>
    </div>
  </article>
</template>
