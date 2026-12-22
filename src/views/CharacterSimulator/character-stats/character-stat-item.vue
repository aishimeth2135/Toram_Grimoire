<template>
  <div>
    <div
      class="flex min-h-10 cursor-pointer flex-wrap items-center justify-between border-b border-(--sim-line) p-1"
      @click="detailVisible = !detailVisible"
    >
      <template v-if="!statResult.origin.isBoolStat">
        <div class="min-w-8">
          {{ statResult.name }}
        </div>
        <span
          v-if="
            (statResult.origin.min !== null && statResult.originalValue < statResult.origin.min) ||
            (statResult.origin.max !== null && statResult.originalValue > statResult.origin.max)
          "
          class="text-red-60 ml-2 underline"
        >
          {{ statResult.displayValue }}
        </span>
        <span v-else class="text-primary-60 ml-2">
          {{ statResult.displayValue }}
        </span>
      </template>
      <span v-else class="text-primary-60">
        {{ statResult.name }}
      </span>
      <div
        v-if="showPreviewValues"
        class="flex w-full flex-wrap items-center space-x-2 text-sm text-(--sim-muted)"
      >
        <div v-for="data in showStatDetailDatas.datas" :key="data.id">
          {{ data.title.value }}
        </div>
      </div>
    </div>
    <div v-if="detailVisible" class="border-primary-10 mt-2 mb-4 border">
      <div
        class="border-primary-10 text-primary-50 flex flex-wrap items-center border-b px-3 py-1 text-sm"
      >
        <cy-icon icon="lucide:tag" class="text-primary-20 mr-2" />
        {{ numberToFixed(statResult.originalValue, 4) }}
        <div
          v-if="statResult.origin.min || statResult.origin.max"
          class="ml-auto flex items-center space-x-2.5"
        >
          <div v-if="statResult.origin.min" class="flex items-center">
            <cy-icon icon="lucide:arrow-down" small class="mr-1" />
            {{ statResult.origin.min }}
          </div>
          <div v-if="statResult.origin.max" class="flex items-center">
            <cy-icon icon="lucide:arrow-up" small class="mr-1" />
            {{ statResult.origin.max }}
          </div>
        </div>
      </div>
      <div
        v-if="statDetailCaption"
        class="stat-detail-caption border-primary-10 border-b px-3 py-2 text-sm text-gray-50"
        v-html="statDetailCaption"
      />
      <div
        v-if="showStatDetailDatas.conditionalBase"
        class="gap-icon text-primary-90 inline-flex items-center"
      >
        <cy-icon icon="lucide:sword" class="text-primary-30" />
        <span>
          <CharacterStatDetailEquipments
            :equipment-texts="showStatDetailDatas.conditionalBase.title.equipments"
          />
          <span v-if="showStatDetailDatas.conditionalBase.title.caption" class="ml-2">
            {{ showStatDetailDatas.conditionalBase.title.caption }}
          </span>
        </span>
      </div>
      <div class="max-w-full space-y-2 overflow-x-auto p-3 text-sm">
        <div v-for="data in showStatDetailDatas.datas" :key="data.id">
          <div class="text-primary-70 mr-2 flex items-center gap-2">
            <cy-icon icon="lucide:tag" class="text-primary-20" />
            {{ data.title.text }}
            <span v-if="data.title.value !== null" class="text-primary-50">
              {{ data.title.value }}
            </span>
          </div>
          <div v-if="data.lines.length !== 0" class="mt-1.5 space-y-0.5 pb-1 pl-1">
            <div v-for="line in data.lines" :key="'line-' + line.iid" class="flex gap-2">
              <cy-icon icon="lucide:plus" small class="icon-first-line" />
              <div class="flex flex-wrap items-center">
                <template v-if="typeof line.title === 'string'">
                  <span class="mr-2">
                    {{ line.title }}
                  </span>
                  <span class="text-primary-50">{{ line.value }}</span>
                </template>
                <template v-else>
                  <CharacterStatDetailEquipments
                    v-if="line.title.equipments.length !== 0"
                    :equipment-texts="line.title.equipments"
                    class="mr-2"
                  />
                  <div class="flex items-center">
                    <span v-if="line.title.caption" class="mr-2">
                      {{ line.title.caption }}
                    </span>
                    <span class="text-primary-50">{{ line.value }}</span>
                  </div>
                </template>
              </div>
            </div>
          </div>
          <CharacterStatRecordedDetails
            v-if="data.statRecorded"
            class="mt-1.5"
            :stat="data.statRecorded"
          />
        </div>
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
