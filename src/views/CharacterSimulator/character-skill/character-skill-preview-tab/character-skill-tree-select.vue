<script lang="ts" setup>
import { computed, ref, shallowRef } from 'vue'
import { useI18n } from 'vue-i18n'

import Grimoire from '@/shared/Grimoire'

import type { SkillBuild } from '@/lib/Character/SkillBuild'
import type { SkillTree, SkillTreeCategory } from '@/lib/Skill/Skill'

import SimulatorChoice from '../../common/simulator-choice.vue'
import SimulatorMenu from '../../common/simulator-menu.vue'
import SimulatorSearch from '../../common/simulator-search.vue'

interface Props {
  skillBuild: SkillBuild
}

const props = defineProps<Props>()

const { t } = useI18n()
const query = ref('')
const pendingRemoval = shallowRef<SkillTree | null>(null)

const groups = computed<{ category: SkillTreeCategory; skillTrees: SkillTree[] }[]>(() => {
  const keyword = query.value.trim().toLowerCase()
  return Grimoire.Skill.skillRoot.skillTreeCategorys
    .map(category => ({
      category,
      skillTrees: category.skillTrees.filter(tree => tree.name.toLowerCase().includes(keyword)),
    }))
    .filter(group => group.skillTrees.length)
})

const toggleTree = (tree: SkillTree) => {
  pendingRemoval.value = null
  const build = props.skillBuild
  if (
    build.hasSkillTree(tree) &&
    tree.skills.some(skill => build.hasSkill(skill) && build.getSkillLevel(skill) > 0)
  ) {
    pendingRemoval.value = tree
    return
  }

  build.toggleSkillTreeSelected(tree)
}

const confirmRemoval = () => {
  const tree = pendingRemoval.value
  if (tree && props.skillBuild.hasSkillTree(tree)) {
    props.skillBuild.toggleSkillTreeSelected(tree)
  }
  pendingRemoval.value = null
}
</script>

<template>
  <SimulatorMenu :title="t('character-simulator.skill-build.skill-trees-directory.title')">
    <template #trigger="{ shown }">
      <button class="sim-action" :class="{ active: shown }" @click="pendingRemoval = null">
        <cy-icon icon="lucide:plus" />{{ t('character-simulator.workbench.add-tree') }}
      </button>
    </template>
    <div class="sticky top-0 z-1 bg-(--sim-paper) pb-2">
      <SimulatorSearch
        v-model="query"
        :placeholder="t('character-simulator.skill-build.search-trees')"
        @update:model-value="pendingRemoval = null"
      />
    </div>
    <section v-for="{ category, skillTrees } in groups" :key="category.id" class="pb-2">
      <h4 class="sim-title px-2 py-1">{{ category.name }}<span class="sim-rule" /></h4>
      <div v-for="tree in skillTrees" :key="tree.skillTreeId">
        <SimulatorChoice
          class="w-full"
          :selected="skillBuild.hasSkillTree(tree)"
          @click="toggleTree(tree)"
        >
          {{ tree.name }}
        </SimulatorChoice>
        <div v-if="pendingRemoval === tree" class="p-2">
          <p class="text-sm text-(--sim-loss)">
            {{ t('character-simulator.skill-build.remove-tree-warning', { name: tree.name }) }}
          </p>
          <div class="flex justify-end gap-2">
            <button class="sim-action" @click="pendingRemoval = null">
              {{ t('global.cancel') }}
            </button>
            <button class="sim-action" @click="confirmRemoval">
              <cy-icon icon="lucide:trash" />{{ t('global.remove') }}
            </button>
          </div>
        </div>
      </div>
    </section>
    <p v-if="!groups.length" class="py-3 text-center text-sm text-(--sim-muted)">
      {{ t('common.tips.search-no-result') }}
    </p>
  </SimulatorMenu>
</template>
