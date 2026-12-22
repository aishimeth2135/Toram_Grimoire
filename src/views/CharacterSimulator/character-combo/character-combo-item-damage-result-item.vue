<template>
  <div>
    <div class="flex w-full flex-wrap items-center">
      <PaperChoice :selected="enabled" @click="enabled = !enabled">
        {{ result.container.get('name') }}
      </PaperChoice>
      <div class="ml-auto flex items-center gap-1 tabular-nums">
        <div v-if="valid" class="text-primary-80">
          {{ expectedResult }}
        </div>
        <div v-else class="text-(--sim-muted)">
          {{ t('character-simulator.character-damage.no-result') }}
        </div>
        <cy-icon v-if="frequencyVisible && result.container.get('frequency')" icon="lucide:x" />
        <span
          v-if="frequencyVisible"
          class="attr-item"
          v-html="result.container.get('frequency')"
        />
      </div>
      <cy-button-icon
        icon="lucide:list-checks"
        :selected="detailVisible"
        :title="t(detailVisible ? 'global.collapse' : 'global.expand')"
        @click="toggleDetailVisible"
      />
    </div>
    <div v-if="statExtraContainers.length > 0" class="space-y-1 pt-2 pb-1 pl-2">
      <div
        v-for="extraContainer in statExtraContainers"
        :key="extraContainer.instanceId"
        class="flex items-center"
      >
        <cy-button-toggle
          v-model:selected="
            characterStore.currentCharacterState.skillBuild.getSkillBranchState(
              extraContainer.branchItem
            ).enabled
          "
        />
        <CharacterSkillItemStats :stat-containers="extraContainer.statContainers" />
      </div>
    </div>
    <div
      v-if="detailVisible"
      class="mt-2 rounded-xl border border-(--sim-line) bg-(--sim-paper) px-3 py-2 text-sm tabular-nums"
    >
      <div
        v-for="item in calculationItems"
        :key="item.id"
        class="flex items-center justify-between gap-2 py-1"
        :class="{ 'opacity-50': item.hidden }"
      >
        <div
          :class="{ 'text-(--sim-loss)': !item.valueValid }"
          v-html="markText(t(damageItemTitleKeys[item.id]))"
        ></div>
        <div v-if="item.valueValid" class="text-primary-80">
          {{ item.value + item.unit }}
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import PaperChoice from '@/components/ui/form/paper-choice.vue'
import { damageItemTitleKeys } from '@/lib/Damage/DamageCalculation'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'
import type { SkillResult } from '@/stores/views/character/setup'

import { useToggle } from '@/shared/composables/State'
import { markText } from '@/shared/utils/view'

import { StatRecorded } from '@/lib/Character/Stat'
import { getDamageHit } from '@/lib/Skill/Properties'
import { SkillBranch } from '@/lib/Skill/Skill'
import { SkillBranchNames } from '@/lib/Skill/Skill'

import CharacterSkillItemStats from '../character-skill/character-skill-tab/character-skill-item-stats.vue'

import { setupSkilResultExtraStats } from '../character-damage/setup'

interface Props {
  result: SkillResult
  comboRate: number
  unselectedBranches: SkillBranch[]
  extraStats: StatRecorded[]
}
interface Emits {
  (evt: 'update:unselected-branches', value: SkillBranch[]): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const enabled = computed({
  get() {
    return !props.unselectedBranches.includes(props.result.container.branchItem.default)
  },
  set(value) {
    const unselectedBranches = props.unselectedBranches?.slice()
    if (unselectedBranches) {
      const branch = props.result.container.branchItem.default
      if (value) {
        const idx = unselectedBranches.indexOf(branch)
        unselectedBranches.splice(idx, 1)
      } else {
        unselectedBranches.push(branch)
      }
      emit('update:unselected-branches', unselectedBranches)
    }
  },
})

const characterStore = useCharacterStore()
const { t } = useI18n()

const detailVisible = ref(false)
const toggleDetailVisible = useToggle(detailVisible)

const result = computed(() => props.result)

const { extraStats: baseExtraStats } = setupSkilResultExtraStats(result)
const extraStats = computed(() => [...baseExtraStats.value, ...props.extraStats])

const { valid, calculationSnapshot, calculationItems, expectedResult, evaluation } =
  characterStore.setupDamageCalculationExpectedResult(
    result,
    extraStats,
    computed(() => characterStore.targetProperties),
    computed(() => ({
      ...characterStore.calculationOptions,
      comboRate: props.comboRate,
    }))
  )

const frequencyVisible = computed(() => {
  const branch = props.result.container.branchItem
  return valid.value && branch.prop('title') === 'each' && !getDamageHit(branch)
})

const statExtraContainers = computed(() => {
  return props.result.suffixContainers.filter(
    suf => suf.branchItem.isA(SkillBranchNames.Extra) && suf.statContainers.length > 0
  )
})

defineExpose({
  valid,
  calculationSnapshot,
  evaluation,
  expectedResult: computed(() => (enabled.value ? expectedResult.value : 0)),
})
</script>
