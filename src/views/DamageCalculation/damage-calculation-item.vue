<script lang="ts" setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import { useConfirm } from '@/shared/composables/Confirm'
import { markText } from '@/shared/utils/view'

import {
  type CalcItemContainer,
  type CalcItemCustom,
  ContainerTypes,
  damageItemTitleKeys,
} from '@/lib/Damage/DamageCalculation'

import SimulatorNumberField from '@/views/CharacterSimulator/common/simulator-number-field.vue'
import SimulatorRadio from '@/views/CharacterSimulator/common/simulator-radio.vue'

import type { FormulaTerm } from './setup'

interface Props {
  term: FormulaTerm
  selected: boolean
}

const props = defineProps<Props>()

const { t } = useI18n()

const { confirm } = useConfirm()

const showHeading = computed(() => {
  const { container, title } = props.term
  return (
    container.customItemAddable ||
    container.items.size !== 1 ||
    title !== t(damageItemTitleKeys[container.currentItem.base.id])
  )
})

const createCustomItem = (container: CalcItemContainer) => {
  const item = container.createCustomItem()
  if (item) {
    item.name = t(damageItemTitleKeys[item.base.id])
  }
}

const removeCustomItem = async (container: CalcItemContainer, item: CalcItemCustom) => {
  const name = item.name || t(damageItemTitleKeys[item.base.id])
  if (await confirm(t('damage-calculation.remove-item', { name }))) {
    container.removeCustomItem(item)
  }
}

const getContainerItems = (container: CalcItemContainer) => {
  if (!container.selectable && container.base.type === ContainerTypes.Options) {
    return [container.currentItem]
  }

  return [...container.items.values(), ...container.customItems]
}
</script>

<template>
  <article
    :data-editor="term.id"
    class="min-w-0 scroll-mt-(--editor-offset) rounded-xl border-l-[3px] px-1 py-2 sm:px-3"
    :class="selected ? 'border-primary-70 bg-primary-5' : 'border-transparent'"
  >
    <div v-if="showHeading" class="flex flex-wrap items-center justify-between gap-x-2 px-2 pb-1">
      <h3 class="flex items-center gap-1" :class="{ 'text-primary-80': selected }">
        <cy-icon v-if="selected" icon="lucide:crosshair" small class="text-primary-70!" />
        {{ term.title }}
      </h3>
      <span v-if="term.container.hidden" class="text-sm text-(--sim-muted)">{{
        t('damage-calculation.inapplicable')
      }}</span>
      <span v-else-if="term.inactive" class="text-sm text-(--sim-muted)">{{
        t('damage-calculation.disabled')
      }}</span>
      <span
        class="ml-auto tabular-nums"
        :class="term.inactive ? 'text-(--sim-muted)' : 'text-primary-80'"
        >{{ term.value }}</span
      >
    </div>
    <div class="min-w-0 grow divide-y divide-(--sim-line)">
      <div
        v-for="container in term.editableContainers"
        :key="container.base.id"
        class="flex min-w-0 items-start"
      >
        <cy-button-toggle
          v-model:selected="container.enabled"
          :disabled="!container.base.controls.toggle"
          class="mt-1.5 min-h-11 shrink-0"
          :title="t(container.enabled ? 'damage-calculation.disable' : 'damage-calculation.enable')"
        />
        <div
          class="@container/fields min-w-0 grow divide-y divide-(--sim-line)"
          :class="{ 'text-(--sim-muted)': !container.enabled || container.hidden }"
        >
          <div v-for="(item, index) in getContainerItems(container)" :key="item.base.id + index">
            <SimulatorNumberField
              v-model:value="item.value"
              :title="t(damageItemTitleKeys[item.base.id])"
              :range="[item.base.min, item.base.max]"
              :step="item.base.step"
              :unit="item.base.unit"
              class="min-h-14 border-0 @max-[18rem]/fields:flex-col @max-[18rem]/fields:items-stretch @max-[18rem]/fields:gap-1 @max-[18rem]/fields:[&>div:last-child]:self-end"
            >
              <template #title>
                <label v-if="item.isCustom()" class="sim-search focus-within:border-primary-50!">
                  <cy-icon icon="lucide:pencil" />
                  <input
                    v-model="item.name"
                    class="bg-transparent! text-(--sim-ink)"
                    :placeholder="t(damageItemTitleKeys[item.base.id])"
                  />
                </label>
                <SimulatorRadio
                  v-else-if="container.selectable"
                  class="-ml-1"
                  :selected="container.currentItem === item"
                  @click="container.selectItem(item.base.id)"
                >
                  {{ t(damageItemTitleKeys[item.base.id]) }}
                </SimulatorRadio>
                <span v-else v-html="markText(t(damageItemTitleKeys[item.base.id]))" />
              </template>
            </SimulatorNumberField>
            <div v-if="item.isCustom()" class="flex justify-end">
              <button
                class="sim-action text-(--sim-loss)!"
                @click="removeCustomItem(container, item)"
              >
                <cy-icon icon="lucide:trash-2" />{{ t('global.delete') }}
              </button>
            </div>
          </div>
          <button
            v-if="container.customItemAddable"
            class="sim-action"
            @click="createCustomItem(container)"
          >
            <cy-icon icon="lucide:plus" />{{ t('damage-calculation.create-custom-item') }}
            {{ t(damageItemTitleKeys[container.currentItem.base.id]) }}
          </button>
        </div>
      </div>
    </div>
  </article>
</template>
