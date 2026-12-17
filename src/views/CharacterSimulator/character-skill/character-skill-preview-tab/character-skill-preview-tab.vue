<script lang="ts" setup>
import { computed, shallowRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'

import { SkillBuild } from '@/lib/Character/SkillBuild'
import { Skill, SkillTree } from '@/lib/Skill/Skill'
import type { SkillEffectItem } from '@/lib/Skill/SkillComputing'

import CharacterSkillInspect from '../character-skill-inspect.vue'
import CharacterSkillBuildExport from './character-skill-build-export.vue'
import CharacterSkillTreePreview from './character-skill-tree-preview.vue'
import CharacterSkillTreeSelect from './character-skill-tree-select.vue'

import { useSimulatorBack } from '../../setup'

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

useSimulatorBack(() => !!inspectedEffectItem.value, closeSkillInspect)

watch(inspectedEffectItem, effectItem => {
  if (!effectItem) {
    closeSkillInspect()
  }
})

const selectedTree = shallowRef<SkillTree | null>(null)
const trees = computed<SkillTree[]>(() => props.skillBuild.selectedSkillTrees)

watch(
  trees,
  (list, old) => {
    const added = old && list.find(item => !old.includes(item))
    if (added || !selectedTree.value || !list.includes(selectedTree.value)) {
      selectedTree.value = added ?? list[0] ?? null
    }
  },
  { immediate: true }
)

const points = computed<ReturnType<SkillBuild['getSkillPointSum']>>(() =>
  props.skillBuild.getSkillPointSum()
)
</script>

<template>
  <div>
    <div class="flex flex-wrap items-center justify-between gap-2">
      <span v-if="trees.length" class="text-sm text-(--sim-muted)"
        >{{ t('character-simulator.workbench.level') }} {{ points.level }}　{{
          t('character-simulator.workbench.star')
        }}
        {{ points.starGemLevel }}</span
      >
      <span v-else class="py-3 text-(--sim-muted)">{{
        t('character-simulator.skill-build.no-any-skill-tips.0')
      }}</span>
      <div class="flex items-center gap-2">
        <CharacterSkillTreeSelect :skill-build="skillBuild" />
        <CharacterSkillBuildExport v-if="trees.length" :skill-build="skillBuild" />
      </div>
    </div>
    <template v-if="selectedTree">
      <select
        v-model="selectedTree"
        :title="t('character-simulator.skill-build.skill-trees-directory.title')"
        class="my-2 min-h-11 w-full cursor-pointer rounded-xl border border-(--sim-line) bg-(--sim-paper) px-3 text-lg"
      >
        <option v-for="tree in trees" :key="tree.skillTreeId" :value="tree">
          {{ tree.name }}　Lv. {{ skillBuild.getSkillTreePointSum(tree).level }} ·
          {{ t('character-simulator.workbench.star') }}
          {{ skillBuild.getSkillTreePointSum(tree).starGemLevel }}
        </option>
      </select>
      <CharacterSkillTreePreview
        :key="selectedTree.skillTreeId"
        :skill-build="skillBuild"
        :skill-tree="selectedTree"
        @inspect="inspectedSkill = $event"
      />
      <p class="mt-2 text-sm text-(--sim-muted)">
        {{
          isCurrentSkillBuild
            ? t('character-simulator.skill-build.skill-inspect.inspect-caption-1')
            : t('character-simulator.skill-build.skill-inspect.select-build-to-inspect')
        }}
      </p>
    </template>
    <CharacterSkillInspect
      v-if="inspectedEffectItem"
      :visible="true"
      :effect-item="inspectedEffectItem"
      @close="closeSkillInspect"
    />
  </div>
</template>
