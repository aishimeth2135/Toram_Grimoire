<template>
  <div>
    <div class="flex w-full flex-wrap items-center gap-y-1">
      <cy-button-toggle v-model:selected="enabled" />
      <div class="text-primary-80 mr-1.5">
        {{ result.container.get('name') }}
      </div>
      <div class="ml-1 flex items-center gap-0.5 max-sm:order-last max-sm:w-full max-sm:pl-6">
        <div v-if="valid" class="text-primary-50">
          {{ expectedResult }}
        </div>
        <div v-else class="text-primary-30">
          {{ t('character-simulator.character-damage.no-result') }}
        </div>
        <cy-icon v-if="frequencyVisible && result.container.has('frequency')" icon="lucide:x" />
        <SkillBranchPropValue
          v-if="frequencyVisible"
          :result="result.container.result('frequency')"
        />
      </div>
      <span v-if="damageSourceType === 'additional'" class="text-orange-40 ml-3 text-sm">
        {{ t('character-simulator.character-damage.damage-source.additional') }}
      </span>
      <cy-button-icon icon="lucide:list-checks" class="ml-auto" @click="toggleDetailVisible" />
    </div>
    <div
      v-for="bonus in damageSourceBonuses"
      :key="bonus.id"
      class="text-primary-50 flex items-center gap-2 pt-1 pl-5 text-sm"
    >
      <cy-icon icon="lucide:crosshair" />
      <span class="text-primary-50">
        {{ bonus.name }}
      </span>
      +{{ bonus.amount }}
    </div>
    <details class="mt-2">
      <summary class="text-primary-80 cursor-pointer py-2 text-sm">
        {{ t('character-simulator.character-damage.select-buffs') }} · {{ selectedBuffCount }}
      </summary>
      <div v-if="statExtraContainers.length > 0" class="space-y-1 pt-2 pb-1 pl-3">
        <div class="text-gray-40 pr-2 pl-2.5 text-sm">
          {{ t('character-simulator.character-damage.self-optional-buffs') }}
        </div>
        <div
          v-for="extraContainer in statExtraContainers"
          :key="extraContainer.instanceId"
          class="flex items-center"
        >
          <cy-button-check
            v-model:selected="
              characterStore.currentCharacterState.skillBuild.getSkillBranchState(
                extraContainer.branchItem
              ).enabled
            "
          />
          <div class="flex flex-col gap-0.5 text-sm">
            <div v-if="extraContainer.branchItem.hasProp('self_buffs')">
              <SkillBranchPropValue
                v-for="buff in parseSkillSelfBuffs(extraContainer.branchItem.prop('self_buffs'))"
                :key="buff"
                :result="extraContainer.result(`self_buffs/${buff}`)"
              />
            </div>
            <CharacterSkillItemStats
              v-if="extraContainer.statContainers.length > 0"
              :stat-containers="extraContainer.statContainers"
            />
            <div v-else-if="extraContainer.has('dual_element')" class="5 flex items-center py-0">
              <div v-if="extraContainer.has('condition')" class="text-primary-30 mr-3 text-sm">
                {{ extraContainer.get('condition') }}
              </div>
              <div class="text-orange-60 mr-2">
                {{ t('skill-query.branch.dual-element-title') }}
              </div>
              <div class="text-violet-60">
                {{ extraContainer.get('dual_element') }}
              </div>
            </div>
          </div>
        </div>
      </div>
      <CharacterDamageBuffs :result="result" />
    </details>
    <div
      v-if="detailVisible"
      class="border-primary-30 mt-3 ml-5 rounded-sm border bg-white px-3 py-2 text-sm"
    >
      <div
        v-for="item in calculationItems"
        :key="item.id"
        class="flex items-center space-x-2"
        :class="{ 'opacity-50': item.hidden }"
      >
        <div
          :class="{ 'text-orange-60': !item.valueValid }"
          v-html="markText(t(damageItemTitleKeys[item.id]))"
        ></div>
        <div v-if="item.valueValid" class="text-primary-50">
          {{ item.value + item.unit }}
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { damageItemTitleKeys } from '@/lib/Damage/DamageCalculation'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'
import type { SkillResult } from '@/stores/views/character/setup'

import { useToggle } from '@/shared/composables/State'
import { markText } from '@/shared/utils/view'

import { getDamageHit, parseSkillSelfBuffs } from '@/lib/Skill/Properties'
import { SkillBranchNames } from '@/lib/Skill/Skill'
import { getDamageSource } from '@/lib/Skill/SkillComputing'

import SkillBranchPropValue from '@/components/views/skill/branch/layouts/skill-branch-prop-value.vue'

import CharacterSkillItemStats from '../character-skill/character-skill-tab/character-skill-item-stats.vue'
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
const toggleDetailVisible = useToggle(detailVisible)

const enabled = computed<boolean>({
  get() {
    return characterStore.currentCharacterState.skillBuild.getSkillBranchState(
      props.result.container.branchItem
    ).enabled
  },
  set(value) {
    characterStore.currentCharacterState.skillBuild.getSkillBranchState(
      props.result.container.branchItem
    ).enabled = value
  },
})

const result = computed(() => props.result)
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

const selectedBuffCount = computed(
  () =>
    characterStore.currentCharacterState.skillBuild.getSkillBranchState(
      props.result.container.branchItem
    ).selectedBuffIds?.length ?? 0
)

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

const statExtraContainers = computed(() => {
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
</script>
