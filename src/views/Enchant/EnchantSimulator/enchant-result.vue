<template>
  <div v-if="enchantResult.length" class="space-y-3 tabular-nums">
    <div class="flex items-center gap-2">
      <h2 class="sim-title">{{ t('enchant-simulator.result.stats') }}<span class="sim-rule" /></h2>
      <button class="sim-action" @click="copyEnchantResultText">
        <cy-icon icon="lucide:copy" />{{ t('global.copy') }}
      </button>
    </div>
    <div class="flex items-center gap-1 rounded-xl bg-(--sim-haze) px-3 py-2">
      <dl class="grid grow grid-cols-2 gap-2">
        <div>
          <dt class="text-sm text-(--sim-muted)">{{ t('enchant-simulator.success-rate') }}</dt>
          <dd class="text-lg whitespace-nowrap">{{ successRate }}</dd>
        </div>
        <div>
          <dt class="text-sm text-(--sim-muted)">
            {{ t('enchant-simulator.expected-success-rate') }}
          </dt>
          <dd class="text-primary-80 text-lg whitespace-nowrap">{{ expectedSuccessRate }}</dd>
        </div>
      </dl>
      <button
        class="sim-action w-11 shrink-0"
        :class="{ active: showRates }"
        :title="t('enchant-simulator.result.success-rate-detail.title')"
        @click="showRates = !showRates"
      >
        <cy-icon icon="lucide:info" />
      </button>
    </div>
    <div v-if="showRates" class="space-y-2 text-sm leading-relaxed text-(--sim-muted)">
      <p v-for="text in successRateDetailCaptions" :key="text" v-html="text" />
    </div>
    <button class="sim-action w-full justify-between!" @click="toggleResultStatsVisible">
      {{ t('enchant-simulator.result.details') }}
      <cy-icon :icon="resultStatsVisible ? 'lucide:chevron-up' : 'lucide:chevron-down'" />
    </button>
    <div v-if="resultStatsVisible" class="space-y-3">
      <div class="flex flex-wrap gap-x-4 gap-y-1">
        <span
          v-for="item in enchantResultStats"
          :key="item.stat.statId"
          :class="item.negative ? 'text-(--sim-loss)' : 'text-(--sim-positive)'"
          >{{ item.text }}</span
        >
      </div>
      <dl
        class="grid grid-cols-[repeat(auto-fit,minmax(7rem,1fr))] gap-x-4 gap-y-1 border-t border-(--sim-line) pt-2 text-sm"
      >
        <div
          v-for="item in enchantResultMaterials"
          :key="item.title"
          class="flex items-center justify-between gap-1"
        >
          <dt class="text-(--sim-muted)">{{ item.title }}</dt>
          <dd>{{ item.value }}</dd>
        </div>
      </dl>
    </div>
    <h3 class="sim-title">
      {{ t('enchant-simulator.result.operation-steps-quantity') }}
      {{ equipment.operationStepsQuantity }}<span class="sim-rule" />
    </h3>
    <ol class="divide-y divide-(--sim-line)">
      <li v-for="(item, idx) in enchantResult" :key="item.iid" class="flex items-start gap-2 py-2">
        <span class="shrink-0 whitespace-nowrap text-(--sim-gold)">{{ idx + 1 }}.</span>
        <div class="flex min-w-0 grow flex-wrap items-baseline gap-x-2 gap-y-1">
          <template v-for="(part, index) in item.parts" :key="index">
            <span v-if="typeof part === 'string'">{{ part }}</span>
            <span v-else :class="{ 'text-(--sim-loss)': part.negative }">{{ part.text }}</span>
          </template>
          <span
            class="ml-auto inline-flex items-center gap-1 text-sm whitespace-nowrap text-(--sim-muted)"
            :title="t('enchant-simulator.remaining-potential')"
          >
            <cy-icon icon="lucide:sparkles" small />{{ item.remainingPotential }} pt
          </span>
        </div>
      </li>
    </ol>
  </div>
  <div v-else class="space-y-3 py-3 text-(--sim-muted)">
    <h2 class="sim-title">{{ t('enchant-simulator.result.stats') }}<span class="sim-rule" /></h2>
    <p class="text-sm">{{ t('enchant-simulator.result.empty') }}</p>
  </div>
</template>

<script lang="ts" setup>
import { enchantEquipmentKeys } from '../translationKeys'
import { storeToRefs } from 'pinia'
import { computed, ref, toRefs } from 'vue'
import { useI18n } from 'vue-i18n'

import { useEnchantStore } from '@/stores/views/enchant'

import { useNotify } from '@/shared/composables/Notify'
import { useToggle } from '@/shared/composables/State'
import CY from '@/shared/utils/Cyteria'
import { trimFloatStringZero } from '@/shared/utils/string'
import { markText } from '@/shared/utils/view'

import {
  EnchantEquipment,
  EnchantStepStat,
  EnchantStepTypes,
  enchantStates,
} from '@/lib/Enchant/Enchant'

import { getSuccessRateDisplay } from './utils'

interface Props {
  equipment: EnchantEquipment
}

const props = defineProps<Props>()
const { equipment } = toRefs(props)

const { t, tm } = useI18n()
const store = useEnchantStore()
const { config } = storeToRefs(store)
const notify = useNotify()

const showRates = ref(false)
const resultStatsVisible = ref(true)
const toggleResultStatsVisible = useToggle(resultStatsVisible)

interface EnchantResultPart {
  stat: EnchantStepStat
  text: string
  negative: boolean
}
const enchantResult = computed(() => {
  const validSteps = equipment.value.validSteps

  const insertOdd = (target: any[], src: any[]) => {
    let cur = 1,
      cnt = 0
    while (cnt < src.length || cur < target.length) {
      target.splice(cur, 0, src[cnt])
      cnt += 1
      cur += 2
    }
  }

  const result = validSteps.map((step, idx) => {
    let text = ''
    let parts: (EnchantResultPart | string)[] = []
    if (step.type === EnchantStepTypes.Each) {
      const stat = step.stats[0]
      const tparts = [
        {
          stat,
          text: stat.showEach(),
          negative: stat.value < 0,
        },
        {
          stat,
          text: stat.showCurrent(),
          negative: stat.value < 0,
        },
      ]
      const textParts = t('enchant-simulator.result.enchant-step-each', {
        stat: '{}',
        target: '{}',
      }).split('{}')
      insertOdd(textParts, tparts)
      parts = textParts
      text = parts.map(item => (typeof item !== 'string' ? item.text : item)).join('')
    } else {
      const tparts = step.stats.map(stat => ({
        stat,
        text: stat.showCurrent(),
        negative: stat.value < 0,
      }))
      parts = [t('enchant-simulator.result.enchant-step-normal'), ...tparts]
      text =
        t('enchant-simulator.result.enchant-step-normal') + tparts.map(item => item.text).join('｜')
    }
    const remainingPotential = step.remainingPotential
    text += '｜' + remainingPotential + 'pt'
    return {
      iid: idx,
      text,
      parts,
      remainingPotential,
    }
  })
  return result
})

const enchantResultStats = computed(() => {
  const eq = equipment.value
  return eq
    .stats(eq.lastStep!.index)
    .sort((item1, item2) => {
      const av = item1.stat.base.order + (item1.value < 0 ? 99999 : 0)
      const bv = item2.stat.base.order + (item2.value < 0 ? 99999 : 0)
      return av - bv
    })
    .map(stat => ({
      text: stat.showAmount(),
      stat,
      negative: stat.value < 0,
    }))
})

const enchantResultMaterials = computed(() => {
  const titleList = tm('enchant-simulator.material-point-type-list') as string[]
  return equipment.value.allMaterialPointCost.map((item, idx) => ({
    title: titleList[idx],
    value: item,
  }))
})

const successRate = computed(() => getSuccessRateDisplay(equipment.value))
const expectedSuccessRate = computed(() => {
  const rate = equipment.value.successRate
  if (rate === -1) {
    return t('enchant-simulator.success-rate-unlimited')
  }
  if (rate >= 100) {
    return '100%'
  }

  let positiveNums = enchantResultStats.value.filter(item => item.stat.value >= 0).length
  if (positiveNums > 1 && config.value.hasExpertsCustomization2Skill) {
    positiveNums -= 1
  }
  let res = Math.pow(Math.floor(rate) / 100, positiveNums) * 100
  res = Math.min(100, res)
  return trimFloatStringZero(res.toFixed(2)) + '%'
})

const successRateDetailCaptions = computed(() => {
  return (tm('enchant-simulator.result.success-rate-detail.captions') as string[]).map(text =>
    markText(text)
  )
})

const copyEnchantResultText = () => {
  const resultStatsText = enchantResultStats.value.map(item => item.text).join('｜')
  const materialsSkillText = config.value.materialSkillLevels
    .map((item, idx) => `${enchantResultMaterials.value[idx].title} Lv.${item}`)
    .join('｜')
  const materialsText = enchantResultMaterials.value
    .map(item => `${item.title} ${item.value}`)
    .join('｜')
  const stepsText = enchantResult.value.map((item, idx) => `${idx + 1}. ${item.text}`).join('\n')
  const basePotential =
    equipment.value.basePotential === enchantStates.EquipmentBasePotentialMinimum
      ? ''
      : `${t('enchant-simulator.equipment-base-potential')}｜${equipment.value.basePotential}\n`
  CY.copyToClipboard(
    `✩ ${t(enchantEquipmentKeys[equipment.value.fieldType])}\n` +
      `${t('enchant-simulator.equipment-original-potential')}｜${
        equipment.value.originalPotential
      }\n` +
      `${t('enchant-simulator.smith-level')}｜${config.value.smithLevel}\n` +
      basePotential +
      `✩ ${t('enchant-simulator.result.stats')}\n` +
      `${resultStatsText}\n` +
      `✩ ${t('enchant-simulator.result.materials-skill-levels')}\n` +
      `${materialsSkillText}\n` +
      `✩ ${t('enchant-simulator.result.materials')}\n` +
      `${materialsText}\n\n` +
      `${t('enchant-simulator.result.operation-steps-quantity')}｜${
        equipment.value.operationStepsQuantity
      }\n\n` +
      `${stepsText}\n\n` +
      `✩ ${t('enchant-simulator.success-rate')}｜${successRate.value}\n` +
      `✩ ${t('enchant-simulator.expected-success-rate')}｜${expectedSuccessRate.value}\n\n` +
      '｜cy-grimoire.netlify.app｜'
  )
  notify(t('enchant-simulator.tips.copy-result-text-success'))
}
</script>
