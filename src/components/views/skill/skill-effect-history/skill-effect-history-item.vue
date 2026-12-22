<template>
  <div
    class="skill-effect-history-item-wrapper rounded-[14px] border border-(--skill-line) bg-(--skill-paper)"
  >
    <button
      class="skill-action w-full gap-2 px-3"
      :class="{ active: detailVisible }"
      @click="detailVisible = !detailVisible"
    >
      <cy-icon icon="lucide:history" />
      {{ historyItem.date }}
      <cy-icon
        :icon="detailVisible ? 'lucide:chevron-up' : 'lucide:chevron-down'"
        class="ml-auto"
      />
    </button>
    <div
      v-if="introductionBranchItemDatas.length > 0 && !detailVisible"
      class="px-3 pb-2 text-(--skill-muted)"
    >
      <SkillBranch
        :skill-branch-item="introductionBranchItemDatas[0].branchItem"
        :computing="computing"
        sub
      />
    </div>
    <div v-if="detailVisible" class="p-2 sm:p-3">
      <div v-if="introductionBranchItemDatas.length > 0" class="space-y-3 pb-4">
        <div
          v-for="{ branchItem, iid } in introductionBranchItemDatas"
          :key="iid"
          class="text-(--skill-muted)"
        >
          <SkillBranch :skill-branch-item="branchItem" :computing="computing" sub />
        </div>
      </div>
      <div v-if="stackBranchItemDatas.length > 0" class="space-y-3 pb-4">
        <div v-for="{ branchItem, iid } in stackBranchItemDatas" :key="iid">
          <SkillBranch :skill-branch-item="branchItem" :computing="computing" sub />
        </div>
      </div>
      <div
        v-for="{ branchItem, next } in displayedBranchItemDatas"
        :key="branchItem.overrideId"
        class="history-item-compare"
      >
        <div>
          <SkillBranch :skill-branch-item="branchItem" :computing="computing" sub />
        </div>
        <div class="flex justify-center py-1">
          <cy-icon icon="lucide:chevrons-down" class="text-(--skill-gold)" />
        </div>
        <div v-if="next && !next.isEmpty">
          <SkillBranch :skill-branch-item="next" :computing="computing" sub />
        </div>
        <div v-else class="flex items-center justify-center gap-2 py-2 text-(--skill-loss)">
          <cy-icon icon="lucide:book-minus" class="text-inherit" />
          {{ t('skill-query.branch-removed') }}
        </div>
      </div>
      <div
        v-for="{ branchItem, iid } in addedBranchItemDatas"
        :key="iid"
        class="history-item-compare"
      >
        <div class="flex items-center justify-center gap-2 py-2 text-(--skill-positive)">
          <cy-icon icon="lucide:book-plus" class="text-inherit" />
          {{ t('skill-query.branch-added') }}
        </div>
        <div class="flex justify-center py-1">
          <cy-icon icon="lucide:chevrons-down" class="text-(--skill-gold)" />
        </div>
        <div>
          <SkillBranch :skill-branch-item="branchItem" :computing="computing" sub />
        </div>
      </div>
      <div
        v-for="{ branchItem, iid } in removedBranchItemDatas"
        :key="iid"
        class="history-item-compare"
      >
        <div>
          <SkillBranch :skill-branch-item="branchItem" :computing="computing" sub />
        </div>
        <div class="flex justify-center py-1">
          <cy-icon icon="lucide:chevrons-down" class="text-(--skill-gold)" />
        </div>
        <div class="flex items-center justify-center gap-2 py-2 text-(--skill-loss)">
          <cy-icon icon="lucide:book-minus" class="text-inherit" />
          {{ t('skill-query.branch-removed') }}
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, ref, toRefs } from 'vue'
import { useI18n } from 'vue-i18n'

import { instanceEquals } from '@/shared/services/InstanceId'

import { SkillBranchNames } from '@/lib/Skill/Skill'
import { SkillComputingContainer, SkillEffectItemHistory } from '@/lib/Skill/SkillComputing'

import SkillBranch from '../branch/skill-branch.vue'

interface Props {
  computing: SkillComputingContainer
  skillEffectHistoryItem: SkillEffectItemHistory
}

const props = defineProps<Props>()

const { skillEffectHistoryItem: historyItem } = toRefs(props)

const { t } = useI18n()

const displayedBranchItems = computed(() =>
  historyItem.value.modifiedBranchItems.filter(branch => !branch.propBoolean('invisible'))
)
const displayedBranchItemDatas = computed(() => {
  return displayedBranchItems.value.map(branchItem => {
    const next = historyItem.value.nexts.get(branchItem.instanceId) ?? null
    return {
      branchItem,
      next,
    }
  })
})

const usedStackIds = computed(() => {
  const stackIds = new Set<number>()
  displayedBranchItems.value.forEach(bch => bch.linkedStackIds.forEach(id => stackIds.add(id)))
  return [...stackIds]
})

const stackBranchItemDatas = computed(() => {
  return historyItem.value.branchItems
    .filter(
      bch => bch.isA(SkillBranchNames.Stack) && usedStackIds.value.includes(bch.stackId as number)
    )
    .map((bch, iid) => ({ branchItem: bch, iid }))
})

const addedBranchItemDatas = computed(() => {
  const branchIds = historyItem.value.origin.branches
    .filter(bch => bch.isEmpty && bch.hasId())
    .map(bch => bch.overrideId)
  return historyItem.value.branchItems
    .filter(bch => branchIds.includes(bch.overrideId))
    .map((bch, iid) => ({ branchItem: bch, iid }))
})

const introductionBranchItemDatas = computed(() => {
  return historyItem.value.branchItems
    .filter(bch => historyItem.value.introductionBranches.some(_bch => instanceEquals(_bch, bch)))
    .map((bch, iid) => ({ branchItem: bch, iid }))
})

const removedBranchItemDatas = computed(() => {
  return historyItem.value.branchItems
    .filter(bch => historyItem.value.removedBranches.includes(bch))
    .map((bch, iid) => ({ branchItem: bch, iid }))
})

const detailVisible = ref(introductionBranchItemDatas.value.length === 0)
</script>

<style scoped>
.history-item-compare + .history-item-compare {
  margin-top: 12px;
  border-top: 1px solid var(--skill-line);
  padding-top: 12px;
}
</style>
