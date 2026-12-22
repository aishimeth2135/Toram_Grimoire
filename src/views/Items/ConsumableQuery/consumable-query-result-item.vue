<script lang="ts" setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import { type BagConsumable, type BagItemObtain, getObtainTypeKey } from '@/lib/Items/BagItem'

import CategoryQueryRow from '@/components/views/items/category-query-row.vue'
import QueryObtains from '@/components/views/items/query-obtains.vue'
import QueryRecipe from '@/components/views/items/query-recipe.vue'

import type { StatOption } from '@/components/views/items/setup'

interface Props {
  consumable: BagConsumable
  expanded: boolean
  preview: StatOption | null
}

const props = defineProps<Props>()

const { t } = useI18n()

const healResources = ['hp', 'mp'] as const
const restrictions = ['tradable', 'sellable', 'storable'] as const
const caption = computed(() => props.consumable.extra?.caption ?? '')
const restrictionLabels = computed<string[]>(() =>
  restrictions
    .filter(flag => !props.consumable[flag])
    .map(flag => t(`consumable-query.restrictions.${flag}`))
    .filter(label => label !== caption.value.trim())
)
const obtainLabels = {
  synthesist: 'synthesist',
  raid: 'raid',
  trade: 'trade',
  world_drop: 'world-drop',
} as const

function obtainTypeLabel(item: BagItemObtain) {
  const id = item.type ?? 'unknown'
  if (Object.hasOwn(obtainLabels, id)) {
    return t(`consumable-query.obtain-types.${obtainLabels[id as keyof typeof obtainLabels]}`)
  }

  return t(getObtainTypeKey(id))
}

const validObtains = computed<BagItemObtain[]>(() =>
  props.consumable.obtains.filter(
    obtain => obtain.type || obtain.name || obtain.map || obtain.npc || obtain.event || obtain.dye
  )
)

const production = computed<BagItemObtain[]>(() =>
  validObtains.value.filter(item => item.type === 'synthesist')
)
const otherObtains = computed<BagItemObtain[]>(() =>
  validObtains.value.filter(item => item.type !== 'synthesist')
)
</script>

<template>
  <CategoryQueryRow
    :item="consumable"
    icon="lucide:flask-round"
    :expanded="expanded"
    :preview="preview"
    :stat-title="t('consumable-query.content-titles.stats')"
  >
    <template #summary>{{ consumable.belongCategory.name }}</template>
    <template #stats>
      <div
        v-if="
          consumable.heal.hp !== undefined ||
          consumable.heal.mp !== undefined ||
          consumable.duration.time
        "
        class="flex flex-wrap gap-x-4 gap-y-1 text-sm text-(--sim-muted)"
        :class="{ 'mt-2': consumable.stats.length }"
      >
        <template v-for="resource in healResources" :key="resource">
          <span v-if="consumable.heal[resource] !== undefined">
            {{ t(`consumable-query.heal.${resource}`) }}
            <span class="text-primary-80 text-base">{{ consumable.heal[resource] }}</span>
          </span>
        </template>
        <template v-if="consumable.duration.time">
          <span
            >{{ t('consumable-query.duration.time') }}
            <span class="text-primary-80 text-base">{{ consumable.duration.time }}</span></span
          >
          <span v-if="consumable.duration.cycle !== undefined"
            >{{ t('consumable-query.duration.cycle') }}
            <span class="text-primary-80 text-base">{{ consumable.duration.cycle }}</span></span
          >
        </template>
      </div>
      <p v-else-if="!consumable.stats.length" class="text-sm text-(--sim-muted)">
        {{ t('consumable-query.no-any-stat-tips') }}
      </p>
      <p v-if="caption" class="mt-2 text-sm whitespace-pre-line">{{ caption }}</p>
      <ul
        v-if="restrictionLabels.length"
        class="mt-2 flex flex-wrap gap-x-3 text-sm text-(--sim-loss)"
      >
        <li v-for="label in restrictionLabels" :key="label" class="flex items-center gap-1">
          <cy-icon icon="lucide:ban" small class="text-(--sim-loss)" />{{ label }}
        </li>
      </ul>
    </template>
    <div
      v-if="production.length || consumable.recipe"
      class="grid gap-3"
      :class="{ '@min-[34rem]:grid-cols-2': production.length }"
    >
      <section v-if="production.length">
        <h3 class="sim-title mb-1">
          {{ t('consumable-query.content-titles.production') }}<span class="sim-rule" />
        </h3>
        <QueryObtains :obtains="production" :type-label="obtainTypeLabel" show-context />
      </section>
      <QueryRecipe namespace="consumable-query" :recipe="consumable.recipe" />
    </div>
    <section v-if="otherObtains.length || (!consumable.recipe && !production.length)">
      <h3 class="sim-title mb-1">
        {{ t('consumable-query.content-titles.obtains') }}<span class="sim-rule" />
      </h3>
      <QueryObtains
        v-if="otherObtains.length"
        :obtains="otherObtains"
        :type-label="obtainTypeLabel"
        show-context
      />
      <p v-else class="text-sm text-(--sim-muted)">
        {{ t('consumable-query.no-any-obtain-tips') }}
      </p>
    </section>
  </CategoryQueryRow>
</template>
