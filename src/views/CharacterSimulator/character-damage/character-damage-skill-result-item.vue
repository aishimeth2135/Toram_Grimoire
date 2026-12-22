<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'
import type { SkillResult } from '@/stores/views/character/setup'

import { markText } from '@/shared/utils/view'

import { damageItemTitleKeys } from '@/lib/Damage/DamageCalculation'
import { getDamageHit, parseSkillSelfBuffs } from '@/lib/Skill/Properties'
import { SkillBranchNames } from '@/lib/Skill/Skill'
import { type SkillBranchItemBaseChilds, getDamageSource } from '@/lib/Skill/SkillComputing'

import SkillBranchPropValue from '@/components/views/skill/branch/layouts/skill-branch-prop-value.vue'

import CharacterSkillItemStats from '../character-skill/character-skill-tab/character-skill-item-stats.vue'
import SimulatorChoice from '../common/simulator-choice.vue'
import CharacterDamageBuffs from './character-damage-buffs.vue'

import {
  setupDamageSourceBonuses,
  setupSkilResultExtraStats,
  setupStoreDamageCalculationExpectedResult,
} from './setup'

interface Props {
  result: SkillResult
}

const props = defineProps<Props>()

const characterStore = useCharacterStore()
const { t } = useI18n()
const detailVisible = ref(false)
const buffsVisible = ref(false)

const branchState = (branch: SkillBranchItemBaseChilds) =>
  characterStore.currentCharacterState.skillBuild.getSkillBranchState(branch)

const result = computed<SkillResult>(() => props.result)
const enabled = computed(() => branchState(result.value.container.branchItem).enabled)
const damageSourceBonuses = setupDamageSourceBonuses(result)
const damageSourceType = computed(() =>
  getDamageSource(props.result.container.branchItem)?.prop('type')
)

const { extraStats } = setupSkilResultExtraStats(result)

const { valid, calculationItems, expectedResult } = setupStoreDamageCalculationExpectedResult(
  result,
  extraStats
)

const frequencyVisible = computed(() => {
  const branch = props.result.container.branchItem
  return valid.value && branch.prop('title') === 'each' && !getDamageHit(branch)
})

// An "each" result is per hit. DamageHit branches already include all their hits.
// Additional sources are counted with their target, never as a second stand-alone hit.
const contribution = computed(() => {
  if (!enabled.value || getDamageSource(result.value.container.branchItem)) {
    return 0
  }
  if (!valid.value) {
    return null
  }

  const container = result.value.container
  const count =
    frequencyVisible.value && container.has('frequency') ? container.getValueSum('frequency') : 1
  return (
    expectedResult.value * count +
    damageSourceBonuses.value.reduce((sum, bonus) => sum + bonus.amount, 0)
  )
})

defineExpose({ contribution })

const statExtraContainers = computed<SkillResult['suffixContainers']>(() => {
  return props.result.suffixContainers.filter(suf => {
    if (!suf.branchItem.isA(SkillBranchNames.Extra)) {
      return false
    }
    return (
      suf.statContainers.length > 0 ||
      suf.has('dual_element') ||
      suf.branchItem.hasProp('self_buffs')
    )
  })
})

const selectedBuffCount = computed(() => {
  const selectedIds = branchState(props.result.container.branchItem).selectedBuffIds ?? []
  return (
    selectedIds.length +
    statExtraContainers.value.filter(extra => branchState(extra.branchItem).enabled).length
  )
})
</script>

<template>
  <div class="py-1">
    <div class="flex flex-wrap items-center gap-x-1 pr-1 min-[365px]:gap-x-2 min-[365px]:pr-2">
      <cy-button-toggle
        v-model:selected="branchState(result.container.branchItem).enabled"
        class="min-h-11"
      />
      <div class="min-w-0 grow basis-20 text-balance" :class="{ 'text-(--sim-muted)': !enabled }">
        {{ result.container.get('name') }}
        <span v-if="damageSourceType === 'additional'" class="text-sm text-(--sim-muted)">
          {{ t('character-simulator.character-damage.damage-source.additional') }}
        </span>
      </div>
      <div
        class="ml-auto flex flex-wrap items-center justify-end gap-1 tabular-nums"
        :class="enabled && valid ? 'text-primary-80' : 'text-(--sim-muted)'"
      >
        <span v-if="!enabled" class="text-sm">{{
          t('character-simulator.character-damage.excluded')
        }}</span>
        <template v-if="valid">
          {{ expectedResult.toLocaleString() }}
          <template v-if="frequencyVisible && result.container.has('frequency')">
            <cy-icon icon="lucide:x" small />
            <SkillBranchPropValue :result="result.container.result('frequency')" />
          </template>
        </template>
        <span v-else>{{ t('character-simulator.character-damage.no-result') }}</span>
      </div>
    </div>
    <div
      v-for="bonus in damageSourceBonuses"
      :key="bonus.id"
      class="flex items-center gap-2 px-2 text-sm text-(--sim-positive)"
    >
      <cy-icon icon="lucide:crosshair" />
      <span>{{ bonus.name }}</span>
      <span class="ml-auto shrink-0 tabular-nums">+{{ bonus.amount.toLocaleString() }}</span>
    </div>
    <div class="flex flex-wrap items-center justify-end gap-1 text-sm">
      <button
        class="sim-action"
        :class="{ active: buffsVisible }"
        @click="buffsVisible = !buffsVisible"
      >
        {{ t('character-simulator.character-damage.select-buffs') }} · {{ selectedBuffCount }}
        <cy-icon :icon="buffsVisible ? 'lucide:chevron-up' : 'lucide:chevron-down'" small />
      </button>
      <button
        class="sim-action"
        :class="{ active: detailVisible }"
        @click="detailVisible = !detailVisible"
      >
        {{ t('character-simulator.character-damage.breakdown') }}
        <cy-icon :icon="detailVisible ? 'lucide:chevron-up' : 'lucide:chevron-down'" small />
      </button>
    </div>
    <section
      v-show="buffsVisible"
      class="my-2 rounded-xl border border-(--sim-line) bg-(--sim-haze) p-2 sm:p-3"
    >
      <h5 class="sim-title mb-2">
        {{ t('character-simulator.character-damage.select-buffs') }}<span class="sim-rule" />
      </h5>
      <template v-if="statExtraContainers.length">
        <h6 class="px-2 py-1 text-sm text-(--sim-muted)">
          {{ t('character-simulator.character-damage.self-optional-buffs') }}
        </h6>
        <SimulatorChoice
          v-for="extra in statExtraContainers"
          :key="extra.instanceId"
          class="my-1 w-full"
          :selected="branchState(extra.branchItem).enabled"
          @click="branchState(extra.branchItem).enabled = !branchState(extra.branchItem).enabled"
        >
          <div class="min-w-0 space-y-1 text-sm">
            <div v-if="extra.branchItem.hasProp('self_buffs')">
              <SkillBranchPropValue
                v-for="buff in parseSkillSelfBuffs(extra.branchItem.prop('self_buffs'))"
                :key="buff"
                :result="extra.result(`self_buffs/${buff}`)"
              />
            </div>
            <CharacterSkillItemStats
              v-if="extra.statContainers.length"
              :stat-containers="extra.statContainers"
            />
            <div v-else-if="extra.has('dual_element')" class="flex flex-wrap items-center gap-x-2">
              <span v-if="extra.has('condition')" class="text-(--sim-muted)">{{
                extra.get('condition')
              }}</span>
              {{ t('skill-query.branch.dual-element-title') }}
              <span class="text-primary-80">{{ extra.get('dual_element') }}</span>
            </div>
          </div>
        </SimulatorChoice>
      </template>
      <CharacterDamageBuffs :result="result" />
    </section>
    <section
      v-if="detailVisible"
      class="my-2 rounded-xl border border-(--sim-line) bg-(--sim-haze) px-2 py-1 text-sm sm:px-3"
    >
      <h5 class="sim-title py-1">
        {{ t('character-simulator.character-damage.breakdown') }}<span class="sim-rule" />
      </h5>
      <div
        v-for="item in calculationItems"
        :key="item.id"
        class="flex flex-wrap items-center justify-between gap-x-2 border-b border-(--sim-line) py-2 last:border-0"
        :class="{ 'text-(--sim-muted)': item.hidden }"
      >
        <span v-html="markText(t(damageItemTitleKeys[item.id]))" />
        <span v-if="item.hidden" class="text-sm">{{
          t('character-simulator.character-damage.excluded')
        }}</span>
        <span v-if="item.valueValid" class="ml-auto tabular-nums">{{
          item.value + item.unit
        }}</span>
      </div>
    </section>
  </div>
</template>
