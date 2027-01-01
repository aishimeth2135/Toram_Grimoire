<template>
  <AppLayoutMain class="paper-theme skill-query-page tabular-nums">
    <div class="skill-query grow">
      <div class="sq-page">
        <header class="sq-header">
          <button
            class="flex min-h-11 min-w-0 cursor-pointer items-center gap-2 text-left"
            @click="toggleSearchVisible"
          >
            <cy-icon v-if="currentSkill" :icon="getSkillIconPath(currentSkill)" width="1.875rem" />
            <cy-icon v-else icon="lucide:book-open" class="text-primary-mark" width="1.375rem" />
            <span class="truncate text-lg">{{
              currentSkill?.name ?? t('app.page-title.skill-query')
            }}</span>
          </button>
          <button
            class="sq-search ml-auto"
            :title="t('skill-query.search-tips')"
            @click="toggleSearchVisible"
          >
            <cy-icon icon="lucide:search" class="text-primary-ink" />
            <span class="hidden sm:inline">{{ t('skill-query.search-tips') }}</span>
          </button>
          <button
            v-if="currentSkillTree"
            class="paper-action shrink-0"
            :title="t('skill-query.back-to-tree')"
            @click="goToSkillTop"
          >
            <cy-icon icon="lucide:arrow-up-to-line" width="1.125rem" />
            <span class="hidden sm:inline">{{ t('skill-query.skill-tree') }}</span>
          </button>
        </header>
        <SkillQueryNavigation
          v-if="currentSkillTreeCategory"
          :categories="skillRoot.skillTreeCategorys"
          :category="currentSkillTreeCategory"
          :tree="currentSkillTree"
          @category="selectCurrentSkillTreeCategory"
          @tree="selectCurrentSkillTree"
        />
        <div v-if="currentSkillTree" class="sq-workspace">
          <section ref="treeElement" class="paper-surface sq-tree min-w-0">
            <div class="flex min-h-13 items-center gap-2 px-3 pt-2 sm:px-4">
              <h2 class="paper-title">
                <span class="sq-tree-name">{{ currentSkillTree.name }}</span>
                <span class="sq-tree-caption">{{ t('skill-query.skill-tree') }}</span>
                <span class="paper-rule" />
              </h2>
              <button
                v-if="!currentSkillItem"
                class="paper-action sq-list-jump text-sm"
                @click="showList"
              >
                <cy-icon icon="lucide:list" small />
                {{ t('skill-query.skill-list') }}
              </button>
              <button
                v-if="canZoom"
                class="paper-action shrink-0 text-sm"
                :class="{ active: zoom }"
                @click="zoom = !zoom"
              >
                <cy-icon :icon="zoom ? 'lucide:shrink' : 'lucide:expand'" small />
                {{ t(zoom ? 'skill-query.tree-full' : 'skill-query.tree-zoom') }}
              </button>
            </div>
            <div :key="currentSkillTree.skillTreeId" ref="diagram" class="sq-diagram mx-1">
              <SkillTreeDiagram
                class="mx-auto"
                :class="zoom ? 'max-w-none' : 'h-auto max-w-full'"
                :skill-tree="currentSkillTree"
                :current-skill="currentSkill"
                select-by-name
                @skill-click="selectCurrentSkill"
              />
            </div>
          </section>
          <section ref="skillEffectElement" class="paper-surface sq-result min-w-0">
            <SkillQueryMenu
              v-model:selected-equipment="currentEquipment"
              :skill-computing-container="computingContainer"
              :skill-tree="currentSkillTree"
              :skill-item="currentSkillItem"
            />
            <div v-if="currentSkillItem" class="p-3 sm:p-4">
              <div class="mb-2 flex items-center gap-2">
                <h2 class="paper-title">
                  {{ currentSkillItem.skill.name }}<span class="paper-rule" />
                </h2>
                <button class="paper-action text-sm" @click="showList">
                  <cy-icon icon="lucide:list" />
                  {{ t('skill-query.skill-list') }}
                </button>
              </div>
              <SkillEffect v-if="effectItem" :effect-item="effectItem" />
              <div v-else class="bg-haze space-y-3 rounded-xl p-3">
                <div class="flex items-center gap-2">
                  <cy-icon icon="lucide:info" class="text-gold" />
                  {{ t('skill-query.no-any-skill-effect-match-message.0') }}
                </div>
                <p class="text-muted text-sm">
                  {{ t('skill-query.no-any-skill-effect-match-message.1') }}
                </p>
                <SkillSwitchEffectButtons
                  :skill-item="currentSkillItem"
                  @select-equipment="currentEquipment = $event"
                />
              </div>
              <button
                v-if="mainStore.devMode"
                class="paper-action mt-3"
                :class="{ active: skillDevVisible }"
                @click="toggleSkillDevVisible"
              >
                <cy-icon icon="lucide:list-tree" />
              </button>
              <SkillDevDetail v-if="skillDevVisible" :skill="currentSkillItem.skill" class="mt-2" />
            </div>
            <div v-else class="p-3 sm:p-4">
              <h2 class="paper-title mb-2">
                {{ t('skill-query.skill-list') }}
                <span class="text-muted text-sm">{{ currentSkillTree.skills.length }}</span>
                <span class="paper-rule" />
              </h2>
              <div class="sq-list">
                <button
                  v-for="skill in currentSkillTree.skills"
                  :key="skill.skillId"
                  class="hover:bg-primary-tint hover:text-primary-ink border-line flex min-h-12 cursor-pointer items-center gap-2 border-b px-1 py-1.5 text-left"
                  @click="selectCurrentSkill(skill)"
                >
                  <cy-icon :icon="getSkillIconPath(skill)" width="1.75rem" />
                  {{ skill.name }}
                  <cy-icon icon="lucide:chevron-right" small class="text-muted ml-auto" />
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
    <SkillQuerySearch
      :visible="searchVisible"
      @close="toggleSearchVisible(false)"
      @submit="selectCurrentSkillFromSearch"
    />
  </AppLayoutMain>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, provide, ref, useTemplateRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'

import { useMainStore } from '@/stores/app/main'

import Grimoire from '@/shared/Grimoire'
import { useAppPageActions } from '@/shared/composables/App'
import { useResizeObserver } from '@/shared/composables/ElementObserver'
import { useToggle } from '@/shared/composables/State'
import { toInt } from '@/shared/utils/number'

import type { Skill, SkillRoot, SkillTree, SkillTreeCategory } from '@/lib/Skill/Skill'
import { getSkillIconPath } from '@/lib/Skill/drawSkillTree'

import AppLayoutMain from '@/components/app-layout/app-layout-main.vue'
import { SkillEffectNavigationInjectionKey } from '@/components/views/skill/injection-keys'
import SkillEffect from '@/components/views/skill/skill-effect.vue'
import { AppRouteNames } from '@/router/enums'

import SkillDevDetail from './skill-dev-detail.vue'
import SkillQueryMenu from './skill-query-menu/index.vue'
import SkillQueryNavigation from './skill-query-navigation.vue'
import SkillQuerySearch from './skill-query-search.vue'
import SkillSwitchEffectButtons from './skill-switch-effect-buttons.vue'
import SkillTreeDiagram from '@/components/views/skill/skill-tree-diagram.vue'

import { setupSkillQueryComputingContainer, useSkillQueryState } from './setup'

defineOptions({
  name: 'SkillQuery',
})

const zoom = ref(false)
const canZoom = ref(false)
const searchVisible = ref(false)
const toggleSearchVisible = useToggle(searchVisible)
const skillDevVisible = ref(false)
const toggleSkillDevVisible = useToggle(skillDevVisible)

const { t } = useI18n()
const router = useRouter()
const route = useRoute()
const mainStore = useMainStore()

const treeElement = useTemplateRef('treeElement')
const diagram = useTemplateRef('diagram')
const skillEffectElement = useTemplateRef('skillEffectElement')

const { scrollToPageTop: goToSkillTop } = useAppPageActions()

useResizeObserver(diagram, () => {
  const container = diagram.value
  const svg = container?.querySelector('svg')
  canZoom.value = !!container && !!svg && svg.viewBox.baseVal.width > container.clientWidth
})

const jumpToSkillEffect = async (behavior: ScrollBehavior = 'smooth') => {
  await nextTick()
  const tree = treeElement.value
  const result = skillEffectElement.value
  if (!tree || !result) {
    return
  }

  // Keep both navigation levels visible when the tree and result sit side by side.
  if (tree.getBoundingClientRect().right <= result.getBoundingClientRect().left) {
    goToSkillTop()
    return
  }

  result.scrollIntoView({ behavior })
}

const skillRoot = computed<SkillRoot>(() => Grimoire.Skill.skillRoot)

const {
  currentSkill,
  currentSkillTree,
  currentSkillTreeCategory,
  currentEquipment,
  updateCurrentSkillTreeCategory,
  updateCurrentSkillTree,
  updateCurrentSkill,
} = useSkillQueryState()

const updateRouteParam = (skillId: string) => {
  const publicId = skillRoot.value.publicIds[skillId]
  router.replace({
    name: AppRouteNames.SkillQuery,
    params: { idType: publicId ? 'id' : '', skillId: publicId ?? skillId },
    query: route.query,
    hash: route.hash,
  })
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

provide(SkillEffectNavigationInjectionKey, skill => selectCurrentSkill(skill, true))

const showList = () => {
  if (currentSkill.value && currentSkillTree.value) {
    selectCurrentSkillTree(currentSkillTree.value)
  }
  jumpToSkillEffect()
}

const selectCurrentSkillFromSearch = (skill: Skill) => {
  toggleSearchVisible(false)
  selectCurrentSkill(skill, true)
}

const restoreSelection = () => {
  const raw = route.params.skillId
  const id =
    route.params.idType === 'id'
      ? Object.entries(skillRoot.value.publicIds).find(([, number]) => String(number) === raw)?.[0]
      : raw
  if (!route.params.idType && typeof id === 'string' && skillRoot.value.publicIds[id]) {
    updateRouteParam(id)
  }
  if (!id && currentSkillTreeCategory.value) {
    if (currentSkill.value) {
      updateRouteParam(currentSkill.value.skillId)
    }
    return
  }

  const [categoryId, treeId, skillId] =
    typeof id === 'string' && id ? id.split('-').map(part => toInt(part)) : []
  const categories = skillRoot.value.skillTreeCategorys
  const category = categories.find(item => item.id === categoryId)
  if (!category) {
    if (categories[0]) {
      updateCurrentSkillTreeCategory(categories[0])
    }
    return
  }

  updateCurrentSkillTreeCategory(category)
  const tree = category.skillTrees.find(item => item.id === treeId)
  if (tree) {
    updateCurrentSkillTree(tree)
    const skill = tree.skills.find(item => item.id === skillId)
    if (skill) {
      updateCurrentSkill(skill)
    }
  }
}

restoreSelection()

onMounted(() => {
  if (currentSkill.value) {
    jumpToSkillEffect('instant')
  }
})

const { computingContainer, currentSkillItem } = setupSkillQueryComputingContainer(currentSkill)
const effectItem = computed(
  () => currentSkillItem.value?.findEffectItem(currentEquipment.value) ?? null
)
</script>

<style src="./skill-query.css"></style>
