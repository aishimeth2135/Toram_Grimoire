<template>
  <div
    class="border"
    :data-expanded="detailVisible || undefined"
    :class="
      detailVisible
        ? 'border-line bg-paper mb-1 overflow-hidden rounded-xl'
        : 'border-b-line border-transparent has-[+[data-expanded]]:border-b-transparent'
    "
  >
    <button
      type="button"
      class="hover:bg-primary-tint flex min-h-11 w-full cursor-pointer flex-wrap items-center gap-x-2 gap-y-1 p-2 text-left tabular-nums"
      :class="{ 'bg-primary-tint text-primary-ink': detailVisible }"
      @click="detailVisible = !detailVisible"
    >
      <span class="min-w-0 flex-1 wrap-anywhere">{{ statResult.name }}</span>
      <cy-icon
        v-if="statResult.origin.isBoolStat"
        icon="lucide:check"
        class="text-positive shrink-0"
      />
      <span
        v-else
        class="shrink-0 whitespace-nowrap"
        :class="limited ? 'text-loss underline underline-offset-4' : 'text-primary-ink'"
      >
        {{ statResult.displayValue }}
      </span>
      <cy-icon
        :icon="detailVisible ? 'lucide:chevron-up' : 'lucide:chevron-down'"
        class="text-muted shrink-0"
        small
      />
      <span v-if="showPreviewValues" class="text-muted flex w-full flex-wrap gap-x-2 text-sm">
        <span v-for="data in showStatDetailDatas.datas" :key="data.id" class="whitespace-nowrap">
          {{ data.title.value }}
        </span>
      </span>
    </button>
    <div v-if="detailVisible" class="px-3 text-sm tabular-nums">
      <div class="space-y-2 py-3">
        <dl
          v-if="!statResult.origin.isBoolStat || min !== null || max !== null"
          class="text-ink flex flex-wrap gap-x-5 gap-y-2"
        >
          <div v-if="!statResult.origin.isBoolStat">
            <dt class="text-muted">
              {{ t('character-simulator.character-stat-detail.original-value') }}
            </dt>
            <dd class="whitespace-nowrap">
              {{
                statResult.origin.getDisplayValue(numberToFixed(statResult.originalValue, 4), true)
              }}
            </dd>
          </div>
          <div
            v-if="min !== null"
            :class="statResult.originalValue < min ? 'text-loss' : '[&>dt]:text-muted'"
          >
            <dt>{{ t('character-simulator.character-stat-detail.minimum') }}</dt>
            <dd class="whitespace-nowrap">{{ statResult.origin.getDisplayValue(min, true) }}</dd>
          </div>
          <div
            v-if="max !== null"
            :class="statResult.originalValue > max ? 'text-loss' : '[&>dt]:text-muted'"
          >
            <dt>{{ t('character-simulator.character-stat-detail.maximum') }}</dt>
            <dd class="whitespace-nowrap">{{ statResult.origin.getDisplayValue(max, true) }}</dd>
          </div>
        </dl>
        <div
          v-if="statDetailCaption"
          class="border-line text-muted border-l-2 pl-2 leading-relaxed"
          v-html="statDetailCaption"
        />
        <div v-if="showStatDetailDatas.conditionalBase" class="flex items-start gap-2">
          <cy-icon icon="lucide:sword" class="icon-first-line text-muted shrink-0" />
          <div class="min-w-0">
            <CharacterStatDetailEquipments
              v-if="showStatDetailDatas.conditionalBase.title.equipments.length"
              :equipment-texts="showStatDetailDatas.conditionalBase.title.equipments"
            />
            {{ showStatDetailDatas.conditionalBase.title.caption }}
          </div>
        </div>
      </div>
      <div
        v-for="data in showStatDetailDatas.datas"
        :key="data.id"
        class="border-line space-y-2 border-t py-2.5"
      >
        <div class="text-primary-ink flex items-baseline justify-between gap-2">
          <span class="min-w-0">{{ data.title.text }}</span>
          <span v-if="data.title.value !== null" class="whitespace-nowrap">{{
            data.title.value
          }}</span>
        </div>
        <div v-if="data.lines.length" class="space-y-1.5">
          <div
            v-for="line in data.lines"
            :key="line.iid"
            class="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-2"
          >
            <span v-if="typeof line.title === 'string'" class="text-muted">{{ line.title }}</span>
            <template v-else>
              <CharacterStatDetailEquipments
                v-if="line.title.equipments.length"
                :equipment-texts="line.title.equipments"
                :class="{ 'col-span-2': line.title.caption }"
              />
              <span v-if="line.title.caption">{{ line.title.caption }}</span>
            </template>
            <span class="col-start-2 whitespace-nowrap">{{ line.value }}</span>
          </div>
        </div>
        <CharacterStatRecordedDetails
          v-if="data.statRecorded?.sources.length"
          :stat="data.statRecorded"
        />
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import type { CharacterStatResultWithId } from '@/stores/views/character/setup'

import { lastElement } from '@/shared/utils/array'
import { type TextWithId, getTextsWithId } from '@/shared/utils/data/text'
import { numberToFixed } from '@/shared/utils/number'
import { lookupTranslationKey } from '@/shared/utils/translation'

import type { CharacterStatResultConditionBase } from '@/lib/Character/Character'
import { StatTypes } from '@/lib/Character/Stat'

import CharacterStatDetailEquipments from './character-stat-detail-equipments.vue'
import CharacterStatRecordedDetails from './character-stat-recorded-details.vue'

type EquipmentCondition =
  | '1h_sword'
  | '2h_sword'
  | 'bow'
  | 'bowgun'
  | 'staff'
  | 'magic_device'
  | 'knuckle'
  | 'dual_sword'
  | 'halberd'
  | 'katana'
  | 'main.none'
  | 'sub.magic_device'
  | 'sub.knuckle'
  | 'sub.arrow'
  | 'sub.dagger'
  | 'sub.shield'
  | 'armor.normal'
  | 'armor.dodge'
  | 'armor.defense'
  | 'armor.none'

const conditionKeys = {
  '1h_sword': 'character-simulator.character-stat-detail.equipment-restriction-text.1h_sword',
  '2h_sword': 'character-simulator.character-stat-detail.equipment-restriction-text.2h_sword',
  'bow': 'character-simulator.character-stat-detail.equipment-restriction-text.bow',
  'bowgun': 'character-simulator.character-stat-detail.equipment-restriction-text.bowgun',
  'staff': 'character-simulator.character-stat-detail.equipment-restriction-text.staff',
  'magic_device':
    'character-simulator.character-stat-detail.equipment-restriction-text.magic_device',
  'knuckle': 'character-simulator.character-stat-detail.equipment-restriction-text.knuckle',
  'dual_sword': 'character-simulator.character-stat-detail.equipment-restriction-text.dual_sword',
  'halberd': 'character-simulator.character-stat-detail.equipment-restriction-text.halberd',
  'katana': 'character-simulator.character-stat-detail.equipment-restriction-text.katana',
  'main.none': 'character-simulator.character-stat-detail.equipment-restriction-text.main.none',
  'sub.magic_device':
    'character-simulator.character-stat-detail.equipment-restriction-text.sub.magic_device',
  'sub.knuckle': 'character-simulator.character-stat-detail.equipment-restriction-text.sub.knuckle',
  'sub.arrow': 'character-simulator.character-stat-detail.equipment-restriction-text.sub.arrow',
  'sub.dagger': 'character-simulator.character-stat-detail.equipment-restriction-text.sub.dagger',
  'sub.shield': 'character-simulator.character-stat-detail.equipment-restriction-text.sub.shield',
  'armor.normal':
    'character-simulator.character-stat-detail.equipment-restriction-text.armor.normal',
  'armor.dodge': 'character-simulator.character-stat-detail.equipment-restriction-text.armor.dodge',
  'armor.defense':
    'character-simulator.character-stat-detail.equipment-restriction-text.armor.defense',
  'armor.none': 'character-simulator.character-stat-detail.equipment-restriction-text.armor.none',
} as const satisfies {
  [
    K in EquipmentCondition
  ]: `character-simulator.character-stat-detail.equipment-restriction-text.${K}`
}

interface Props {
  characterStatResult: CharacterStatResultWithId
  previewVisible: boolean
}

const props = defineProps<Props>()

const statResult = computed(() => props.characterStatResult)

const { t } = useI18n()

const detailVisible = ref(false)

const min = computed(() => statResult.value.origin.min)
const max = computed(() => statResult.value.origin.max)

const limited = computed(() => {
  const { originalValue } = statResult.value
  return (
    (min.value !== null && originalValue < min.value) ||
    (max.value !== null && originalValue > max.value)
  )
})

interface DetailLineTitle {
  equipments: TextWithId[]
  caption: string | null
}
interface DetailLine {
  iid: number
  title: string | DetailLineTitle
  value: string | null
}

const handleConditional = (conditionBase: CharacterStatResultConditionBase): DetailLineTitle => {
  const { condition, title: caption } = conditionBase
  let strs: string[] = []
  if (condition === null) {
    strs = caption ? [] : [t('character-simulator.character-stat-detail.additional-value')]
  } else {
    const str = condition
      .replace(/\s+/g, '')
      .replace(/(?:&&|\|\|)#[a-zA-Z0-9._]+/g, '')
      .replace(/#[a-zA-Z0-9._]+(?:&&|\|\|)/g, '')
      .replace(/@([a-zA-Z0-9._]+)/g, (match, conditionId: string) => {
        const key = lookupTranslationKey(conditionKeys, conditionId)
        return (key ? t(key) : match) + ','
      })
      .replace(/&&|\|\|/g, match => (match === '&&' ? '+,' : '/,'))
      .replace(/\(|\)/g, match => match + ',')
      .replace(/^\(([^)]+)\)$/, (_match, p1) => p1)

    strs = str.split(',')
    if (lastElement(strs) === '') {
      strs.pop()
    }
  }

  const equipments = getTextsWithId(strs)

  return {
    equipments,
    caption,
  }
}

const showStatDetailDatas = computed(() => {
  type SubDisplayedPartKeys = 'multiplier' | 'constant' | 'total'
  type DisplayedPartKeys = 'base' | SubDisplayedPartKeys

  const valueFix = (value: number) => numberToFixed(value, 3).toString()
  const getStatTypeByPartKey = (partKey: SubDisplayedPartKeys) => {
    switch (partKey) {
      case 'multiplier':
        return StatTypes.Multiplier
      case 'constant':
        return StatTypes.Constant
      case 'total':
        return StatTypes.Total
    }
  }

  const result = statResult.value
  const linkedBaseStat = result.origin.linkedStatBase

  const conditionalBase = result.conditionalBase
    ? {
        title: handleConditional(result.conditionalBase),
      }
    : null

  const getDisplayedData = (key: DisplayedPartKeys) => {
    const value = result.statValueParts[key]
    const isBase = key === 'base'

    let title: {
      text: string
      value: string | null
    }

    if (isBase) {
      title = {
        text: t('character-simulator.character-stat-detail.base-value'),
        value: valueFix(result.statValueParts.base),
      }
    } else {
      const statType = getStatTypeByPartKey(key)
      title = {
        text: linkedBaseStat?.show(statType, value) ?? '',
        value: null,
      }
      if (result.isDefaultFormula) {
        if (key === 'multiplier') {
          const displayedValue = valueFix((value * result.statValueParts.base) / 100)
          title.value = (displayedValue.startsWith('-') ? '' : '+') + displayedValue
        } else {
          title.value = linkedBaseStat?.showValue(statType, value, false) ?? null
        }
      }
    }

    title.text = title.text || t('character-simulator.character-stat-detail.additional-value')

    const displayedLines: DetailLine[] = []
    const adds = result.statPartsDetail.additionalValues[key].filter(add => add.value !== 0)

    const hasExtraUnit = key === 'multiplier' || key === 'total'

    if (adds.length !== 0) {
      const initValue = result.statPartsDetail.initValue[key]
      let hasInit = false
      if (initValue !== 0) {
        displayedLines.push({
          title: t('character-simulator.character-stat-detail.init-value'),
          value: valueFix(initValue) + (hasExtraUnit ? '%' : ''),
          iid: 0,
        })
        hasInit = true
      }
      const addsLines = adds
        .sort(addItem => (addItem.isMul ? 1 : 0))
        .map((addItem, idx) => {
          let resValue = '0'
          if (addItem.isMul) {
            resValue =
              addItem.value > 0 ? `×${valueFix(addItem.value)}` : `×(${valueFix(addItem.value)})`
          } else {
            resValue =
              (addItem.value > 0 && (hasInit || !isBase) ? '+' : '') + valueFix(addItem.value)
            if (!hasInit) {
              hasInit = true
            }
          }

          if (hasExtraUnit) {
            resValue += '%'
          }

          return {
            iid: idx + 1,
            title: handleConditional(addItem),
            value: resValue,
          } as DetailLine
        })
      displayedLines.push(...addsLines)
    }

    if (conditionalBase) {
      const conditionalEqs = conditionalBase.title.equipments
      displayedLines.forEach(line => {
        if (typeof line.title === 'string') {
          return
        }
        const eqs = line.title.equipments
        eqs.forEach((_text, idx) => {
          if (eqs.length - idx < conditionalEqs.length) {
            return
          }
          if (conditionalEqs.every((eq, idx2) => eq.text === eqs[idx + idx2].text)) {
            eqs.splice(idx, conditionalEqs.length)
          }
        })
      })
    }

    return {
      id: key,
      title,
      statRecorded: !isBase ? result.statPartsDetail.statRecordeds[key] : null,
      lines: displayedLines,
    }
  }

  const datas = [getDisplayedData('base')]
  if (result.statValueParts.multiplier) {
    datas.push(getDisplayedData('multiplier'))
  }
  if (result.statValueParts.constant) {
    datas.push(getDisplayedData('constant'))
  }
  if (result.statValueParts.total) {
    datas.push(getDisplayedData('total'))
  }

  return {
    datas,
    conditionalBase,
  }
})

const statDetailCaption = computed(() => {
  return statResult.value.origin.caption.replace(
    /\(\(([^)]+)\)\)/g,
    (_match, m1) => `<span class="cy--text-separate">${m1}</span>`
  )
})

const showPreviewValues = computed(() => {
  if (!props.previewVisible) {
    return false
  }
  if (statResult.value.origin.isBoolStat) {
    return false
  }
  if (showStatDetailDatas.value.datas.length <= 1) {
    return false
  }
  return statResult.value.isDefaultFormula
})
</script>
