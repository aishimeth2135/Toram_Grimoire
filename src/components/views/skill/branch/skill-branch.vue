<template>
  <div
    v-show="branchItem.groupState.parentExpanded"
    :class="rootClass"
    class="skill-branch-wrapper"
  >
    <div :class="{ 'border-primary-50 border-l-2 pl-2 sm:pl-3': subContentVisible }">
      <div class="relative">
        <div
          v-if="currentEffectEquipments && subContentVisible"
          class="mb-2 flex min-h-11 flex-wrap items-center gap-2 pr-12"
        >
          <span class="text-sm text-(--skill-muted)">
            {{ t('skill-query.branch.current-effect-equipments-prefix') }}
          </span>
          <SkillEquipmentButton :equipments="currentEffectEquipments" selected disabled />
        </div>
        <component :is="currentComponent" :branch-item="skillBranchItem" :computing="computing" />
        <button
          v-if="subButtonAvailable"
          class="skill-action absolute top-0 right-0 w-11"
          :class="{ active: subContentVisible }"
          :title="t('skill-query.branch.compared-effect-equipments-prefix')"
          @click="toggleSubContent"
        >
          <cy-icon
            :icon="subContentVisible ? 'lucide:x' : 'lucide:squares-intersect'"
            width="1.125rem"
          />
        </button>
      </div>
      <cy-transition>
        <div v-if="!sub && subContentVisible">
          <div class="flex flex-wrap items-center gap-2 py-2">
            <span class="text-sm text-(--skill-muted)">
              {{ t('skill-query.branch.compared-effect-equipments-prefix') }}
            </span>
            <SkillEquipmentButton
              v-for="(branch, idx) in otherEffectBranches"
              :key="branch.parent.equipmentId"
              :equipments="branch.parent.equipments"
              :selected="currentOtherEffectBranch === branch"
              @click="setCurrentOtherEffectBranch(idx)"
            />
          </div>
          <SkillBranch
            v-if="currentOtherEffectBranch"
            :skill-branch-item="currentOtherEffectBranch"
            :computing="computing"
            sub
          />
        </div>
      </cy-transition>
    </div>
    <div
      v-if="skillBranchItem.groupState.isGroupEnd && !sub"
      class="mt-4 h-px bg-linear-to-r from-(--skill-rule) to-transparent"
    />
  </div>
</template>

<script lang="ts" setup>
import { type Component, computed, toRefs } from 'vue'
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'

import { useToggle } from '@/shared/composables/State'

import { SkillBranchNames } from '@/lib/Skill/Skill'
import {
  SkillBranchItem,
  SkillComputingContainer,
  SkillEffectItem,
} from '@/lib/Skill/SkillComputing'

import SkillBranchBasic from './skill-branch-basic.vue'
import SkillBranchDamage from './skill-branch-damage.vue'
import SkillBranchEffect from './skill-branch-effect.vue'
import SkillBranchHeal from './skill-branch-heal.vue'
import SkillBranchList from './skill-branch-list.vue'
import SkillBranchPassive from './skill-branch-passive.vue'
import SkillBranchProration from './skill-branch-proration.vue'
import SkillBranchReference from './skill-branch-reference.vue'
import SkillBranchStack from './skill-branch-stack.vue'
import skillBranchTable from './skill-branch-table.vue'
import SkillBranchText from './skill-branch-text.vue'
import SkillEquipmentButton from './skill-equipment-button.vue'

import { NORMAL_LAYOUT_BRANCH_NAMES, setupOtherEffectBranches } from './setup'

defineOptions({
  name: 'SkillBranch',
})

interface Props {
  computing: SkillComputingContainer
  skillBranchItem: SkillBranchItem
  sub?: boolean
  contentAuto?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  sub: false,
  contentAuto: true,
})
const { skillBranchItem: branchItem, sub, contentAuto } = toRefs(props)

const { t } = useI18n()

const subContentVisible = ref(false)
const toggleSubContent = useToggle(subContentVisible)

const branchComponents: Partial<Record<SkillBranchNames, Component>> = {
  [SkillBranchNames.Damage]: SkillBranchDamage,
  [SkillBranchNames.Effect]: SkillBranchEffect,
  [SkillBranchNames.Heal]: SkillBranchHeal,
  [SkillBranchNames.Passive]: SkillBranchPassive,
  [SkillBranchNames.Stack]: SkillBranchStack,
  [SkillBranchNames.Proration]: SkillBranchProration,
  [SkillBranchNames.List]: SkillBranchList,
  [SkillBranchNames.Basic]: SkillBranchBasic,
  [SkillBranchNames.Reference]: SkillBranchReference,
  [SkillBranchNames.Table]: skillBranchTable,
  [SkillBranchNames.Text]: SkillBranchText,
  [SkillBranchNames.Tips]: SkillBranchText,
}

const currentComponent = computed<Component>(
  () => branchItem.value.resolveKindConfig(branchComponents) ?? SkillBranchText
)

const paddingBottomClass = computed(() => {
  const curBch = branchItem.value
  const branchItems = curBch.parent.visibleBranchItems
  const idx = branchItems.indexOf(curBch)

  if (idx === branchItems.length - 1 || sub.value) {
    return 'pb-0'
  }

  const nextBch = branchItems[idx + 1]
  const nextNormalLayout = NORMAL_LAYOUT_BRANCH_NAMES.some(kind => nextBch.isA(kind))

  if (curBch.isGroup && curBch.groupState.expanded) {
    return 'pb-1'
  }
  if (nextBch.isGroup || (curBch.isGroup && !curBch.groupState.expanded)) {
    return nextNormalLayout ? 'pb-3' : 'pb-4'
  }
  if (curBch.propBoolean('is_mark') || nextBch.propBoolean('is_mark')) {
    return nextNormalLayout ? 'pb-4' : 'pb-5'
  }
  if (nextBch.isA(SkillBranchNames.Tips)) {
    if (curBch.isA(SkillBranchNames.Text) || curBch.isA(SkillBranchNames.List)) {
      return 'pb-2.5'
    }
    if (curBch.isA(SkillBranchNames.Tips)) {
      return 'pb-0'
    }
  }

  if (curBch.isA(SkillBranchNames.Reference) && nextBch.isA(SkillBranchNames.Reference)) {
    return 'pb-2'
  }
  if (nextBch.isA(SkillBranchNames.Reference)) {
    return 'pb-5'
  }
  if (nextBch.isA(SkillBranchNames.List)) {
    return 'pb-5'
  }
  if (nextBch.isA(SkillBranchNames.Proration)) {
    return 'pb-5'
  }
  return 'pb-4'
})

const rootClass = computed(() => {
  return {
    [paddingBottomClass.value]: true,
    'content-auto': contentAuto.value,
  }
})

const { otherEffectBranches, currentOtherEffectBranch, setCurrentOtherEffectBranch } =
  setupOtherEffectBranches(branchItem)

const currentEffectEquipments = computed(() => {
  const current = branchItem.value
  if (current.overrideId === -1) {
    return null
  }
  if (current.parent instanceof SkillEffectItem) {
    return current.parent.equipments
  }
  return null
})

const subButtonAvailable = computed(() => {
  if (otherEffectBranches.value.length === 0 || sub.value) {
    return false
  }
  return NORMAL_LAYOUT_BRANCH_NAMES.some(kind => branchItem.value.isA(kind))
})
</script>
