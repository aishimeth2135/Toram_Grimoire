<template>
  <div class="skill-effect-wrapper">
    <cy-tabs
      v-if="tabVisible"
      v-model="currentTab"
      plain
      class="mb-4 w-full max-w-sm rounded-xl bg-(--skill-tabs) p-[3px]"
    >
      <cy-tab
        v-for="tab in tabs"
        :key="tab.value"
        :value="tab.value"
        class="hover:text-primary-80! data-[state=active]:text-primary-80! grid min-h-11 flex-1 place-items-center rounded-lg text-[15px] text-(--skill-muted)! data-[state=active]:bg-(--skill-paper) data-[state=active]:shadow-sm"
      >
        {{ t(tab.label) }}
      </cy-tab>
    </cy-tabs>
    <div class="skill-effect-main">
      <div v-if="currentTab === ContentTabs.Info">
        <SkillBranch
          v-for="branchItem in effectItem.visibleBranchItems"
          :key="branchItem.instanceId"
          :skill-branch-item="branchItem"
          :computing="rootComputingContainer"
        />
        <div v-if="registletItemStates.length > 0" class="mt-4 space-y-3">
          <SkillRegistletInfo
            v-for="registletItemState in registletItemStates"
            :key="registletItemState.item.id"
            :registlet-item-state="registletItemState"
          />
          <div class="flex items-start gap-2 px-2 text-sm text-(--skill-muted)">
            <cy-icon icon="lucide:lightbulb" class="icon-first-line text-(--skill-gold)" />
            <i18n-t tag="span" keypath="skill-query.registlet-info-tip" scope="global">
              <template #link>
                <GlossaryTagPopover :name="t('common.Registlet.title')" />
              </template>
            </i18n-t>
          </div>
        </div>
      </div>
      <div v-else-if="currentTab === ContentTabs.History">
        <SkillEffectHistory :skill-effect-item="effectItem" />
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, inject, provide, ref, toRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import { SkillEffectItem } from '@/lib/Skill/SkillComputing'

import GlossaryTagPopover from '@/components/views/glossary/glossary-tag-popover.vue'
import { GlossaryPopoverClassKey } from '@/components/views/glossary/setup'

import SkillRegistletInfo from './branch/layouts/skill-registlet-info.vue'
import SkillBranch from './branch/skill-branch.vue'
import SkillEffectHistory from './skill-effect-history/index.vue'

import { ComputingContainerInjectionKey, SkillEffectInjectionKey } from './injection-keys'

defineOptions({
  name: 'SkillEffect',
})

interface Props {
  effectItem: SkillEffectItem
}

const props = defineProps<Props>()

const { rootComputingContainer, getSkillRegistletItemsState } = inject(
  ComputingContainerInjectionKey
)!

const effectItem = toRef(props, 'effectItem')

const registletItemStates = computed(() => {
  return getSkillRegistletItemsState(props.effectItem.parent.skill)
})

const { t } = useI18n()

const ContentTabs = {
  Info: 0,
  History: 1,
} as const
export type ContentTabs = (typeof ContentTabs)[keyof typeof ContentTabs]

const tabs = [
  { value: ContentTabs.Info, label: 'skill-query.skill-info' },
  { value: ContentTabs.History, label: 'skill-query.historical-record' },
] as const

const currentTab = ref<ContentTabs>(ContentTabs.Info)

const setTab = (tab: ContentTabs) => {
  currentTab.value = tab
}

const tabVisible = computed(() => {
  return props.effectItem.parent.effectItems.some(item => item.historys.length > 0)
})

watch(
  effectItem,
  () => {
    setTab(ContentTabs.Info)
  },
  { immediate: true }
)

provide(GlossaryPopoverClassKey, 'skill-popover skill-glossary p-1 shadow-md')
provide(SkillEffectInjectionKey, {
  currentEffectItem: effectItem,
})
</script>
