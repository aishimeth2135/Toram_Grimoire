<script lang="ts" setup>
import { computed, ref, shallowRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'
import { SKILL_ICON } from '@/shared/consts/route'

import type { SkillBuild } from '@/lib/Character/SkillBuild'
import type { Skill, SkillTree } from '@/lib/Skill/Skill'
import type { SkillEffectItem } from '@/lib/Skill/SkillComputing'

import CharacterSkillBottomMenu from '../character-skill-bottom-menu.vue'
import CharacterSkillInspect from '../character-skill-inspect.vue'
import CharacterSkillBuildExport from './character-skill-build-export.vue'
import CharacterSkillTreeDirectory from './character-skill-tree-directory.vue'
import CharacterSkillTreePreview from './character-skill-tree-preview.vue'
import CharacterSkillTreeSelect from './character-skill-tree-select.vue'

import { skillTreeViews, type SkillTreeView, useSkillMenuState } from '../setup'
import { type SkillTreeEntry, useSkillTreeNavigation } from './setup'

interface Props {
  skillBuild: SkillBuild
}

const props = defineProps<Props>()

const { t } = useI18n()

const characterStore = useCharacterStore()
const isCurrentSkillBuild = computed(
  () =>
    !!characterStore.currentCharacter &&
    characterStore.currentCharacterState.skillBuild === props.skillBuild
)

const inspectedSkill = shallowRef<Skill | null>(null)
const inspectedEffectItem = computed<SkillEffectItem | null>(() => {
  const skill = inspectedSkill.value
  if (
    !isCurrentSkillBuild.value ||
    !skill ||
    !props.skillBuild.hasSkill(skill) ||
    props.skillBuild.getSkillLevel(skill) <= 0
  ) {
    return null
  }

  return characterStore.skillItemStates.get(skill)?.effectItem.value ?? null
})

const closeSkillInspect = () => {
  inspectedSkill.value = null
}

watch(inspectedEffectItem, effectItem => {
  if (!effectItem) {
    closeSkillInspect()
  }
})

const trees = computed<SkillTree[]>(() => props.skillBuild.selectedSkillTrees)
const items = computed<SkillTreeEntry[]>(() =>
  trees.value.map(tree => ({ tree, points: props.skillBuild.getSkillTreePointSum(tree) }))
)
const points = computed<ReturnType<SkillBuild['getSkillPointSum']>>(() =>
  props.skillBuild.getSkillPointSum()
)
const { view } = useSkillMenuState()
const directory = ref(false)

const {
  currentTree,
  highlightedTree,
  pinned,
  browsing,
  expanded,
  wide,
  toolbarTop,
  toolbarHeight,
  editorHeight,
  navHeight,
  goToTree,
} = useSkillTreeNavigation(trees)

const panelFrame = '-mx-2 px-2 ring-1 ring-line'
const panelGap =
  'before:bg-paper before:border-line before:absolute before:inset-x-2 before:bottom-full before:h-1.5 before:border-b'
const compact = computed(() => browsing.value && !wide.value)
const bottomSpace = computed(() => editorHeight.value + navHeight.value)
const lastTreeHeight = computed(
  () => `calc(100dvh - ${toolbarTop.value + toolbarHeight.value + bottomSpace.value}px)`
)

const openDirectory = () => {
  expanded.value = false
  directory.value = true
}

const selectTree = (tree: SkillTree) => {
  directory.value = false
  void goToTree(tree)
}

const changeView = (mode: SkillTreeView) => {
  expanded.value = false
  if (mode === view.value) {
    return
  }

  view.value = mode
  if (browsing.value && currentTree.value) {
    void goToTree(currentTree.value, false)
  }
}
</script>

<template>
  <div ref="preview" :style="{ paddingBottom: trees.length ? bottomSpace + 'px' : undefined }">
    <div
      ref="toolbar"
      :class="
        wide && trees.length
          ? [
              'bg-paper sticky z-10 grid grid-cols-[33%_1fr_auto] items-center gap-x-2 pb-2',
              pinned && [panelFrame, panelGap, 'rounded-xl shadow-md'],
            ]
          : 'contents'
      "
      :style="{ top: toolbarTop + 'px' }"
    >
      <div
        v-show="trees.length"
        ref="summary"
        class="bg-paper col-span-2 flex min-h-11 items-center justify-between gap-1"
        :class="
          !wide && [
            'sticky z-12',
            pinned && [panelFrame, panelGap, expanded ? 'rounded-t-xl' : 'rounded-xl shadow-md'],
          ]
        "
        :style="{ top: toolbarTop + 'px' }"
      >
        <button
          class="paper-action min-w-0 px-1!"
          :title="t('character-simulator.skill-build.skill-trees-directory.title')"
          @click="openDirectory"
        >
          <cy-icon :icon="SKILL_ICON" class="shrink-0 max-[365px]:hidden" />
          <span class="truncate">{{
            compact
              ? currentTree?.name
              : t('character-simulator.skill-build.skill-trees-directory.title')
          }}</span>
          <cy-icon icon="lucide:chevron-down" class="shrink-0" />
        </button>
        <button
          v-if="compact"
          class="paper-action shrink-0"
          :title="t(expanded ? 'global.collapse' : 'global.expand')"
          @click="expanded = !expanded"
        >
          {{ t('character-simulator.workbench.' + view) }}
          <cy-icon :icon="expanded ? 'lucide:chevron-up' : 'lucide:sliders-horizontal'" />
        </button>
        <span v-else class="text-muted text-right text-sm tabular-nums max-[365px]:text-xs">
          {{ t('skill-simulator.skill-level-point') }} {{ points.level }} ·
          {{ t('character-simulator.workbench.star') }} {{ points.starGemLevel }}
        </span>
      </div>
      <div
        class="[overflow-anchor:none]"
        :class="
          wide || !trees.length
            ? 'contents'
            : ['bg-paper pb-1', expanded && [panelFrame, 'sticky z-11 rounded-b-xl shadow-md']]
        "
        :style="{ top: toolbarTop + toolbarHeight + 'px' }"
      >
        <div
          class="flex flex-wrap items-center gap-1"
          :class="wide && trees.length ? 'justify-end' : 'justify-between'"
        >
          <span v-if="!trees.length" class="text-muted py-3">{{
            t('character-simulator.skill-build.no-any-skill-tips.0')
          }}</span>
          <CharacterSkillTreeSelect :skill-build="skillBuild" />
          <CharacterSkillBuildExport v-if="trees.length" :skill-build="skillBuild" />
        </div>
        <div v-if="trees.length" class="paper-tabs grid grid-cols-3">
          <button
            v-for="mode in skillTreeViews"
            :key="mode"
            class="paper-action"
            :class="{ active: view === mode }"
            @click="changeView(mode)"
          >
            {{ t('character-simulator.workbench.' + mode) }}
          </button>
        </div>
      </div>
      <div
        v-show="trees.length"
        ref="editor"
        class="col-span-2"
        :class="{ 'bg-paper fixed inset-x-0 z-20': !wide }"
        :style="{ bottom: navHeight + 'px' }"
      >
        <CharacterSkillBottomMenu class="mx-auto max-w-186" />
      </div>
    </div>
    <p
      v-if="trees.length && (!isCurrentSkillBuild || view === 'list')"
      class="text-muted py-2 text-sm"
    >
      {{
        t(
          isCurrentSkillBuild
            ? 'character-simulator.skill-build.skill-inspect.inspect-caption-1'
            : 'character-simulator.skill-build.skill-inspect.select-build-to-inspect'
        )
      }}
    </p>
    <div ref="list">
      <section
        v-for="({ tree, points: subtotal }, index) in items"
        :key="tree.skillTreeId"
        class="pt-3"
        :style="{ minHeight: index === items.length - 1 ? lastTreeHeight : undefined }"
      >
        <h3
          class="paper-title mb-1 flex min-h-10 flex-wrap items-center gap-2 rounded-lg px-1 transition-colors"
          :class="{ 'bg-primary-10': highlightedTree === tree }"
        >
          {{ tree.name }}<span class="paper-rule" />
          <span class="text-muted text-sm font-normal tabular-nums"
            >{{ t('skill-simulator.skill-level-point') }} {{ subtotal.level }} ·
            {{ t('character-simulator.workbench.star') }} {{ subtotal.starGemLevel }}</span
          >
        </h3>
        <CharacterSkillTreePreview
          :skill-build="skillBuild"
          :skill-tree="tree"
          :view="view"
          @inspect="inspectedSkill = $event"
        />
      </section>
    </div>
    <CharacterSkillTreeDirectory
      v-if="directory"
      :items="items"
      :total="points"
      :current="currentTree"
      @select="selectTree"
      @close="directory = false"
    />
    <CharacterSkillInspect
      v-if="inspectedEffectItem"
      :effect-item="inspectedEffectItem"
      @close="closeSkillInspect"
    />
  </div>
</template>
