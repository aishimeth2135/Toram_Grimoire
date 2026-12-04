<template>
  <AppLayoutMain>
    <cy-top-header class="cursor-pointer" @click="toggleSearchVisible">
      <div v-if="currentSkill" class="gap-icon text-primary-90 inline-flex items-center">
        <cy-icon icon="lucide:book-marked" class="text-primary-30" />
        {{ currentSkill.name }}
      </div>
      <div v-else class="text-primary-30 ml-2">
        {{ t('skill-query.search-tips') }}
      </div>
      <cy-button-icon class="ml-auto" icon="lucide:search" />
    </cy-top-header>
    <div class="px-1">
      <div ref="skillTreeCategoryMenuElement" class="mt-2 px-1">
        <cy-button-action
          v-for="stc in skillRoot.skillTreeCategorys"
          :key="stc.id"
          icon="lucide:library"
          :selected="currentSkillTreeCategory?.id === stc.id"
          @click="selectCurrentSkillTreeCategory(stc)"
        >
          {{ stc.name }}
        </cy-button-action>
      </div>
      <cy-hr />
      <div v-if="currentSkillTreeCategory" class="mb-2 px-1">
        <cy-button-action
          v-for="st in currentSkillTreeCategory.skillTrees"
          :key="st.id"
          icon="lucide:book-marked"
          :selected="currentSkillTree?.id === st.id"
          @click="selectCurrentSkillTree(st)"
        >
          {{ st.name }}
        </cy-button-action>
      </div>
      <div v-if="currentSkillTree" class="max-w-full overflow-x-auto">
        <SkillTreeDiagram
          :skill-tree="currentSkillTree"
          :current-skill="currentSkill"
          @skill-click="selectCurrentSkill"
        />
      </div>
    </div>
    <div
      v-if="currentSkill && currentSkillItem"
      ref="skillEffectElement"
      class="pt-10"
      style="min-height: 50vh"
    >
      <div class="border-orange-60 border-t pt-4">
        <SkillEffect v-if="effectItem" :effect-item="effectItem" />
        <div v-else>
          <cy-default-tips icon="lucide:library">
            <div>{{ t('skill-query.no-any-skill-effect-match-message.0') }}</div>
            <div>{{ t('skill-query.no-any-skill-effect-match-message.1') }}</div>
          </cy-default-tips>
          <div class="mt-4 flex justify-center">
            <SkillSwitchEffectButtons
              :skill-item="currentSkillItem"
              @select-equipment="currentEquipment = $event"
            />
          </div>
        </div>
      </div>
      <div v-if="mainStore.devMode" class="mt-4">
        <cy-button-circle
          icon="lucide:list-tree"
          color="fuchsia"
          small
          toggle
          :selected="skillDevVisible"
          @click="toggleSkillDevVisible"
        />
      </div>
      <SkillDevDetail v-if="skillDevVisible" :skill="currentSkillItem.skill" class="mt-2" />
    </div>
    <SkillQueryMenu
      v-if="currentSkillTree"
      v-model:selected-equipment="currentEquipment"
      :skill-computing-container="computingContainer"
      :skill-tree="currentSkillTree"
      :skill-item="currentSkillItem"
      @go-skill-top="goToSkillTop"
    />
    <SkillQuerySearch
      v-if="searchVisible"
      @close="toggleSearchVisible(false)"
      @submit="selectCurrentSkillFromSearch"
    />
  </AppLayoutMain>
</template>

<script setup lang="ts">
import { type ComputedRef, computed, nextTick, provide, ref, useTemplateRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'

import { useMainStore } from '@/stores/app/main'

import Grimoire from '@/shared/Grimoire'
import { useToggle } from '@/shared/composables/State'
import { toInt } from '@/shared/utils/number'

import { Skill, SkillRoot, SkillTree, SkillTreeCategory } from '@/lib/Skill/Skill'

import AppLayoutMain from '@/components/app-layout/app-layout-main.vue'
import { SkillEffectNavigationInjectionKey } from '@/components/views/skill/injection-keys'
import SkillEffect from '@/components/views/skill/skill-effect.vue'
import { AppRouteNames } from '@/router/enums'

import SkillDevDetail from './skill-dev-detail.vue'
import SkillQueryMenu from './skill-query-menu/index.vue'
import SkillQuerySearch from './skill-query-search.vue'
import SkillSwitchEffectButtons from './skill-switch-effect-buttons.vue'
import SkillTreeDiagram from './skill-tree-diagram.vue'

import { setupSkillQueryComputingContainer, useSkillQueryState } from './setup'

defineOptions({
  name: 'SkillQuery',
})

const searchVisible = ref(false)
const toggleSearchVisible = useToggle(searchVisible)
const skillDevVisible = ref(false)
const toggleSkillDevVisible = useToggle(skillDevVisible)

const { t } = useI18n()
const router = useRouter()
const route = useRoute()
const mainStore = useMainStore()

const skillEffectElement = useTemplateRef('skillEffectElement')
const jumpToSkillEffect = async () => {
  await nextTick()
  if (skillEffectElement.value) {
    skillEffectElement.value.scrollIntoView({ behavior: 'smooth' })
  }
}
const skillTreeCategoryMenuElement = useTemplateRef('skillTreeCategoryMenuElement')
const goToSkillTop = async () => {
  await nextTick()
  if (skillTreeCategoryMenuElement.value) {
    skillTreeCategoryMenuElement.value.scrollIntoView({ behavior: 'auto' })
  }
}

const skillRoot: ComputedRef<SkillRoot> = computed(() => Grimoire.Skill.skillRoot)

const {
  currentSkill,
  currentSkillTree,
  currentSkillTreeCategory,
  currentEquipment,
  updateCurrentSkillTreeCategory,
  updateCurrentSkillTree,
  updateCurrentSkill,
} = useSkillQueryState()

provide(SkillEffectNavigationInjectionKey, skill => updateCurrentSkill(skill, true))

const updateRouteParam = (skillId: string) => {
  router.replace({ name: AppRouteNames.SkillQuery, params: { skillId } })
}

const selectCurrentSkillTreeCategory = (stc: SkillTreeCategory) => {
  updateCurrentSkillTreeCategory(stc)
  updateRouteParam(stc.id.toString())
}

const selectCurrentSkillTree = (st: SkillTree) => {
  updateCurrentSkillTree(st)
  updateRouteParam(st.skillTreeId)
}

const selectCurrentSkill = (skill: Skill, syncParent = false) => {
  updateCurrentSkill(skill, syncParent)
  jumpToSkillEffect()

  updateRouteParam(skill.skillId)
}

const selectCurrentSkillFromSearch = (skill: Skill) => {
  toggleSearchVisible(false)
  selectCurrentSkill(skill, true)
}

if (route.name === AppRouteNames.SkillQuery && currentSkill.value) {
  selectCurrentSkill(currentSkill.value, true)
}

if (route.params.skillId) {
  const skillId = route.params.skillId as string
  skillId.split('-').every((idStr, idx) => {
    const id = toInt(idStr)
    if (idx === 0) {
      const stc = skillRoot.value.skillTreeCategorys.find(item => item.id === id)
      if (stc) {
        selectCurrentSkillTreeCategory(stc)
        return true
      }
    } else if (idx === 1) {
      const st = currentSkillTreeCategory.value!.skillTrees.find(item => item.id === id)
      if (st) {
        selectCurrentSkillTree(st)
        return true
      }
    } else if (idx === 2) {
      const skill = currentSkillTree.value!.skills.find(item => item.id === id)
      if (skill) {
        selectCurrentSkill(skill)
        return true
      }
    }
    return false
  })
}

const { computingContainer, currentSkillItem } = setupSkillQueryComputingContainer(currentSkill)
const effectItem = computed(
  () => currentSkillItem.value?.findEffectItem(currentEquipment.value) ?? null
)
</script>
