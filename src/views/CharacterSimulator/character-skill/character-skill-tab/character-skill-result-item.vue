<template>
  <div class="py-0.5">
    <PaperChoice
      v-if="!hideName"
      class="disabled:text-muted disabled:opacity-100!"
      :selected="branchItemState.enabled"
      :disabled="
        container.statContainers.length === 0 && !container.has('buffs/guaranteed_critical')
      "
      @click="branchItemState.enabled = !branchItemState.enabled"
    >
      {{ container.get('name') || t('skill-query.branch.effect.base-name') }}
    </PaperChoice>
    <div :class="{ 'border-line ml-2 border-l pl-3': !hideName }">
      <div class="py-0.5" :class="{ 'flex items-start gap-2 pl-2': showBaseIcon }">
        <cy-icon
          v-if="showBaseIcon"
          icon="lucide:circle-check"
          width="1.25rem"
          class="mt-0.5"
          :class="branchItemState.enabled ? 'text-primary-ink' : 'text-muted'"
        />
        <div class="min-w-0">
          <SkillBranchPropValue
            v-if="container.statContainers.length === 0"
            :result="container.result('caption')"
          />
          <CharacterSkillItemStats v-else :stat-containers="container.statContainers" />
          <SkillBranchPropValue
            v-if="container.has('buffs/guaranteed_critical')"
            class="block"
            :result="container.result('buffs/guaranteed_critical')"
          />
          <SkillBranchPropValue
            v-if="container.has('buffs/mp_cost_half')"
            class="block"
            :result="container.result('buffs/mp_cost_half')"
          />
        </div>
      </div>
      <CharacterSkillResultSuffixItem
        v-for="suffixContainer in result.suffixContainers"
        :key="suffixContainer.instanceId"
        :container="suffixContainer"
      />
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'
import type { SkillResult } from '@/stores/views/character/setup'

import SkillBranchPropValue from '@/components/views/skill/branch/layouts/skill-branch-prop-value.vue'

import PaperChoice from '@/components/ui/form/paper-choice.vue'
import CharacterSkillItemStats from './character-skill-item-stats.vue'
import CharacterSkillResultSuffixItem from './character-skill-result-suffix-item.vue'

interface Props {
  result: SkillResult
  hideName?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  hideName: false,
})

const characterStore = useCharacterStore()
const { t } = useI18n()

const container = computed(() => props.result.container)

const showBaseIcon = computed(
  () =>
    container.value.statContainers.length > 0 &&
    props.result.suffixContainers.some(suffix => suffix.branchItem.prop('condition') !== 'auto')
)

const branchItemState = computed(() =>
  characterStore.currentCharacterState.skillBuild.getSkillBranchState(container.value.branchItem)
)
</script>
