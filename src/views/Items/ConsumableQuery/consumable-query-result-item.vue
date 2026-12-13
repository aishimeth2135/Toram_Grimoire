<script lang="ts" setup>
import { computed, ref, watchEffect } from 'vue'
import { useI18n } from 'vue-i18n'

import type { StatRestriction } from '@/lib/Character/Stat'
import { type BagItemObtain, type BagConsumable, getObtainTypeKey } from '@/lib/Items/BagItem'

import CardRow from '@/components/card/card-row.vue'
import ShowStat from '@/components/common/show-stat.vue'
import ItemQueryDyeDisplay from '@/views/Items/ItemQuery/item-query-dye-display.vue'

import type { PreviewMode, StatOptionItem } from './setup'

const obtainKeys = {
  'synthesist': 'consumable-query.obtain-types.synthesist',
  'raid': 'consumable-query.obtain-types.raid',
  'trade': 'consumable-query.obtain-types.trade',
  'world-drop': 'consumable-query.obtain-types.world-drop',
} as const satisfies {
  [K in (typeof obtainLabels)[keyof typeof obtainLabels]]: `consumable-query.obtain-types.${K}`
}

const recipeKeys = {
  item_level: 'consumable-query.recipe.item_level',
  item_difficulty: 'consumable-query.recipe.item_difficulty',
  potential: 'consumable-query.recipe.potential',
  set: 'consumable-query.recipe.set',
} as const satisfies { [K in (typeof recipeFields)[number]]: `consumable-query.recipe.${K}` }

const healKeys = {
  hp: 'consumable-query.heal.hp',
  mp: 'consumable-query.heal.mp',
} as const satisfies { [K in (typeof healResources)[number]]: `consumable-query.heal.${K}` }

const restrictionKeys = {
  tradable: 'consumable-query.restrictions.tradable',
  sellable: 'consumable-query.restrictions.sellable',
  storable: 'consumable-query.restrictions.storable',
} as const satisfies { [K in (typeof restrictions)[number]]: `consumable-query.restrictions.${K}` }

interface Props {
  consumable: BagConsumable
  detailVisibleDefault: boolean
  previewStat: StatOptionItem | null
  previewMode: PreviewMode
}

const props = defineProps<Props>()

const { t } = useI18n()
const detailVisible = ref(false)

const recipeFields = ['item_level', 'item_difficulty', 'potential', 'set'] as const
const healResources = ['hp', 'mp'] as const
const restrictions = ['tradable', 'sellable', 'storable'] as const
const caption = computed(() => props.consumable.extra?.caption ?? '')
const restrictionLabels = computed(() =>
  restrictions
    .filter(flag => !props.consumable[flag])
    .map(flag => t(restrictionKeys[flag]))
    .filter(label => label !== caption.value.trim())
)
const obtainLabels = {
  synthesist: 'synthesist',
  raid: 'raid',
  trade: 'trade',
  world_drop: 'world-drop',
} as const

const previewStats = computed<StatRestriction[]>(() => {
  const preview = props.previewStat
  if (!preview) {
    return []
  }

  return props.consumable.stats
    .filter(stat => stat.base === preview.origin && stat.type === preview.type)
    .sort((stat1, stat2) => stat2.value - stat1.value)
})

const validObtains = computed<BagItemObtain[]>(() =>
  props.consumable.obtains.filter(
    obtain => obtain.type || obtain.name || obtain.map || obtain.npc || obtain.event || obtain.dye
  )
)

const obtainsDataConvert = (obtains: BagItemObtain[]) => {
  const icons: Record<string, string> = {
    mobs: 'lucide:package',
    boss: 'lucide:package',
    mini_boss: 'lucide:package',
    quest: 'lucide:scroll-text',
    smith: 'lucide:hammer',
    unknown: 'lucide:file-question-mark',
    other: 'lucide:diamond',
    box: 'mdi:treasure-chest',
    exchange: 'lucide:shopping-bag',
    ex_skill: 'lucide:diamond',
    raid: 'lucide:diamond',
  }
  return obtains.map((item, idx) => {
    const typeId = item.type ?? 'unknown'
    const label = Object.hasOwn(obtainLabels, typeId)
      ? obtainLabels[typeId as keyof typeof obtainLabels]
      : undefined
    const type = label ? t(obtainKeys[label]) : t(getObtainTypeKey(typeId))
    const icon = icons[item.type ?? 'unknown'] ?? icons.unknown
    const name = item.name
    const { map = null, dye = null } = item
    return {
      iid: idx,
      type,
      name,
      nameSuffix: item.nameSuffix,
      npc: item.npc,
      event: item.event,
      map,
      dye,
      icon,
    }
  })
}

type ObtainData = ReturnType<typeof obtainsDataConvert>[number]

const obtainsDatas = computed<ObtainData[]>(() => obtainsDataConvert(validObtains.value))

watchEffect(() => {
  detailVisible.value = props.detailVisibleDefault
})
</script>

<template>
  <CardRow :selected="detailVisible">
    <div
      class="sticky top-0 z-1 min-w-max"
      :class="{ 'bg-white': detailVisible }"
      @click="detailVisible = !detailVisible"
    >
      <cy-list-item>
        <div
          class="gap-icon flex w-40 shrink-0 items-center py-0.5"
          :class="detailVisible ? 'text-red-70' : 'text-primary-90'"
        >
          <cy-icon icon="lucide:flask-round" />
          {{ consumable.name }}
        </div>
        <div v-if="previewMode === 'default'" class="text-primary-50 text-sm">
          {{ consumable.belongCategory.name }}
        </div>
        <div v-else-if="previewStats.length > 0">
          <div v-for="stat in previewStats" :key="stat.statId">
            <ShowStat :stat="stat" :negative-value="stat.value < 0" type="preview" />
          </div>
        </div>
      </cy-list-item>
    </div>
    <cy-transition>
      <div
        v-if="detailVisible"
        class="relative max-w-full overscroll-none bg-white pt-2 pr-3 pb-3 pl-4"
      >
        <div class="content-row">
          <div class="flex">
            <div class="gap-icon text-primary-40 inline-flex items-center text-sm">
              <cy-icon
                icon="mdi:checkbox-multiple-blank-circle-outline"
                small
                class="text-primary-40"
              />
              {{ t('consumable-query.content-titles.stats') }}
            </div>
          </div>
          <div class="pl-5.5">
            <div v-if="consumable.stats.length !== 0" class="pt-2 pb-3">
              <ShowStat
                v-for="(stat, index) in consumable.stats"
                :key="index"
                :stat="stat"
                :negative-value="stat.value < 0"
              />
            </div>
            <template v-for="resource in healResources" :key="resource">
              <div v-if="consumable.heal[resource] !== undefined" class="py-1">
                <span class="text-primary-50 text-sm">{{ t(healKeys[resource]) }}</span>
                <span class="text-primary-70 ml-2">{{ consumable.heal[resource] }}</span>
              </div>
            </template>
            <div v-if="consumable.duration.time" class="py-1">
              <span class="text-primary-50 text-sm">{{ t('consumable-query.duration.time') }}</span>
              <span class="text-primary-70 ml-2">{{ consumable.duration.time }}</span>
              <span
                v-if="consumable.duration.cycle !== undefined"
                class="text-primary-50 ml-3 text-sm"
              >
                {{ t('consumable-query.duration.cycle') }} {{ consumable.duration.cycle }}
              </span>
            </div>
            <div
              v-if="
                !consumable.stats.length &&
                !consumable.heal.hp &&
                !consumable.heal.mp &&
                !consumable.duration.time
              "
              class="text-gray-40 py-3 text-sm"
            >
              {{ t('consumable-query.no-any-stat-tips') }}
            </div>
          </div>
        </div>
        <div v-if="caption || restrictionLabels.length" class="text-primary-70 mb-3 pl-5.5 text-sm">
          <div v-if="caption" class="whitespace-pre-line">
            {{ caption }}
          </div>
          <ul v-if="restrictionLabels.length" class="flex flex-wrap gap-x-3">
            <li v-for="label in restrictionLabels" :key="label">{{ label }}</li>
          </ul>
        </div>
        <div v-if="consumable.recipe">
          <div class="flex">
            <div class="gap-icon text-primary-40 inline-flex items-center text-sm">
              <cy-icon icon="lucide:hammer" small class="text-primary-40" />
              {{ t('consumable-query.recipe.title') }}
            </div>
          </div>
          <div class="py-3 pl-1.5">
            <div
              v-if="recipeFields.some(field => consumable.recipe?.[field] !== undefined)"
              class="pb-3"
            >
              <template v-for="field in recipeFields" :key="field">
                <div v-if="consumable.recipe[field] !== undefined" class="row-attr">
                  <span>{{ t(recipeKeys[field]) }}</span>
                  <span class="text-primary-50 ml-2">{{ consumable.recipe[field] }}</span>
                </div>
              </template>
            </div>
            <div class="pl-3">
              <div v-if="consumable.recipe.cost !== undefined" class="flex items-center">
                <div class="flex w-40">
                  <div class="gap-icon text-primary-90 inline-flex items-center">
                    <cy-icon icon="lucide:coins" class="text-primary-30" />
                    {{ t('consumable-query.recipe.cost') }}
                  </div>
                </div>
                <span class="text-primary-60">
                  {{ consumable.recipe['cost'] + 's' }}
                </span>
              </div>
              <div
                v-for="(material, index) in consumable.recipe.materials"
                :key="index"
                class="flex items-center"
              >
                <div class="flex w-40">
                  <div class="gap-icon text-primary-90 inline-flex items-center">
                    <cy-icon icon="lucide:box" class="text-primary-30" />
                    {{ material.name }}
                  </div>
                </div>
                <span class="text-primary-60">
                  {{ '×' + material.quantity }}
                </span>
              </div>
            </div>
          </div>
        </div>
        <div v-if="!consumable.recipe || obtainsDatas.length !== 0">
          <div class="flex">
            <div class="gap-icon text-primary-40 inline-flex items-center text-sm">
              <cy-icon icon="lucide:search" small class="text-primary-40" />
              {{ t('consumable-query.content-titles.obtains') }}
            </div>
          </div>
          <div class="py-1.5 pl-5">
            <div v-if="obtainsDatas.length !== 0" class="divide-primary-20 -my-1 divide-y">
              <div v-for="data in obtainsDatas" :key="data.iid" class="px-1 pt-1.5 pb-2">
                <div class="flex items-center">
                  <div class="gap-icon text-primary-60 mr-2 inline-flex items-center text-sm">
                    <cy-icon :icon="data.icon" small class="text-primary-30" />
                    {{ data.type }}
                  </div>
                  <span class="text-primary-90">{{ data.name }}</span>
                  <span v-if="data.nameSuffix" class="text-primary-40 ml-1">
                    {{ data.nameSuffix }}
                  </span>
                  <span v-if="data.npc" class="text-primary-90 ml-2">{{ data.npc }}</span>
                </div>
                <div v-if="data.event" class="mt-1 text-sm text-gray-50">{{ data.event }}</div>
                <div v-if="data.dye || data.map" class="mt-1 flex items-center">
                  <ItemQueryDyeDisplay v-if="data.dye" :dye="data.dye" />
                  <div
                    v-if="data.map"
                    class="gap-icon ml-3 inline-flex shrink-0 items-center text-sm text-gray-50"
                  >
                    <cy-icon icon="lucide:map" small class="text-gray-20" />
                    {{ data.map }}
                  </div>
                </div>
              </div>
            </div>
            <div v-else class="text-gray-40 text-sm">
              {{ t('consumable-query.no-any-obtain-tips') }}
            </div>
          </div>
        </div>
      </div>
    </cy-transition>
  </CardRow>
</template>

<style scoped>
@reference "@/tailwind.css";

.row-attr {
  display: inline-flex;
  margin-right: --spacing(2.5);
  margin-bottom: --spacing(1);
  border-width: 2px;
  border-color: var(--color-primary-20);
  padding-inline: --spacing(3);
  padding-block: --spacing(1);
  font-size: var(--text-sm);
  line-height: var(--text-sm--line-height);

  & > span:first-child {
    color: var(--color-gray-50);
  }
}
</style>
