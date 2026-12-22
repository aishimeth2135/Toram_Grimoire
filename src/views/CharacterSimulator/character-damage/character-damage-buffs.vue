<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'
import type { SkillResult } from '@/stores/views/character/setup'

import type { RegistletItem } from '@/lib/Character/RegistletBuild'

import SkillBranchPropValue from '@/components/views/skill/branch/layouts/skill-branch-prop-value.vue'

import CharacterSkillItemStats from '../character-skill/character-skill-tab/character-skill-item-stats.vue'
import SimulatorChoice from '../common/simulator-choice.vue'
import SimulatorSearch from '../common/simulator-search.vue'

interface Props {
  result: SkillResult
}

const props = defineProps<Props>()

type BuffOption = {
  id: string
  name: string
} & (
  | { kind: 'skill'; result: SkillResult }
  | { kind: 'registlet'; item: RegistletItem }
  | { kind: 'enemy-debuff'; caption: string }
)

const characterStore = useCharacterStore()
const { t } = useI18n()
const searchText = ref('')

const branchState = computed(() =>
  characterStore.currentCharacterState.skillBuild.getSkillBranchState(
    props.result.container.branchItem
  )
)
const selectedIds = computed<string[]>(() => branchState.value.selectedBuffIds ?? [])
const allOptions = computed<BuffOption[]>(() => [
  ...characterStore.availableBuffResults.map(result => ({
    id: result.container.branchItem.defaultBranchId,
    name: `${result.root.skill.name} · ${result.container.get('name') || t('skill-query.branch.effect.base-name')}`,
    kind: 'skill' as const,
    result,
  })),
  ...characterStore.availableRegistletBuffItems.map(item => ({
    id: item.base.id,
    name: item.base.name,
    kind: 'registlet' as const,
    item,
  })),
  ...characterStore.enemyDebuffService.allEnemyDebuffList.map(debuff => ({
    id: debuff.type,
    name: debuff.name,
    kind: 'enemy-debuff' as const,
    caption: debuff.caption,
  })),
])
const options = computed<BuffOption[]>(() =>
  allOptions.value.filter(option =>
    option.name.toLowerCase().includes(searchText.value.toLowerCase())
  )
)

const groupTitles = {
  'skill': 'character-simulator.skill-build.title',
  'registlet': 'character-simulator.registlet-build.title',
  'enemy-debuff': 'character-simulator.enemy-debuffs.title',
}

const toggleOption = (option: BuffOption) => {
  const ids = selectedIds.value
  branchState.value.selectedBuffIds = ids.includes(option.id)
    ? ids.filter(id => id !== option.id)
    : [...ids, option.id]
}
</script>

<template>
  <div v-if="allOptions.length" class="space-y-2">
    <SimulatorSearch
      v-model="searchText"
      class="max-[365px]:[&_input]:placeholder:text-sm"
      :placeholder="t('character-simulator.character-damage.search-buffs')"
    />
    <div class="max-h-[40dvh] space-y-1 overflow-y-auto overscroll-contain">
      <template v-for="(option, index) in options" :key="option.id">
        <h6
          v-if="option.kind !== options[index - 1]?.kind"
          class="px-2 py-1 text-sm text-(--sim-muted)"
        >
          {{ t(groupTitles[option.kind]) }}
        </h6>
        <SimulatorChoice
          class="w-full"
          align-first-line
          :selected="selectedIds.includes(option.id)"
          @click="toggleOption(option)"
        >
          <div class="min-w-0">
            {{ option.name }}
            <div v-if="selectedIds.includes(option.id)" class="space-y-1 text-sm text-(--sim-ink)">
              <template v-if="option.kind === 'skill'">
                <CharacterSkillItemStats
                  :stat-containers="option.result.container.statContainers"
                />
                <SkillBranchPropValue
                  v-if="option.result.container.has('buffs/guaranteed_critical')"
                  :result="option.result.container.result('buffs/guaranteed_critical')"
                />
                <SkillBranchPropValue
                  v-if="option.result.container.has('buffs/mp_cost_half')"
                  :result="option.result.container.result('buffs/mp_cost_half')"
                />
                <div v-for="suffix in option.result.suffixContainers" :key="suffix.instanceId">
                  <CharacterSkillItemStats :stat-containers="suffix.statContainers" />
                  <SkillBranchPropValue :result="suffix.result('caption')" />
                </div>
              </template>
              <div v-else-if="option.kind === 'registlet'" class="flex flex-wrap gap-x-3">
                <span v-for="stat in option.item.getBuffStats()" :key="stat.statId">
                  {{ stat.show() }}
                </span>
              </div>
              <div v-else-if="option.kind === 'enemy-debuff'">
                {{ option.caption }}
              </div>
            </div>
          </div>
        </SimulatorChoice>
      </template>
      <p v-if="!options.length" class="py-3 text-center text-sm text-(--sim-muted)">
        {{ t('common.tips.search-no-result') }}
      </p>
    </div>
  </div>
</template>
