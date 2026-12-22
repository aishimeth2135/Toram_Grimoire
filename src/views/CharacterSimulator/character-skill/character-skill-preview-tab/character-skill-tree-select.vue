<script lang="ts" setup>
import { useI18n } from 'vue-i18n'

import Grimoire from '@/shared/Grimoire'

import { SkillBuild } from '@/lib/Character/SkillBuild'

import CardRow from '@/components/card/card-row.vue'
import CardRows from '@/components/card/card-rows.vue'
import IconSelection from '@/components/common/icon-selection.vue'

interface Props {
  skillBuild: SkillBuild
}

defineProps<Props>()

const { t } = useI18n()

const allSkillTreeCategorys = Grimoire.Skill.skillRoot.skillTreeCategorys.map(category => {
  return {
    category,
    skillTrees: category.skillTrees,
  }
})
</script>

<template>
  <cy-popover placement="bottom-end">
    <template #default="{ shown }">
      <button class="sim-action" :class="{ active: shown }">
        <cy-icon icon="lucide:plus" />{{ t('character-simulator.workbench.add-tree') }}
      </button>
    </template>
    <template #popper>
      <div class="max-h-[65dvh] overflow-auto overscroll-contain px-3 py-2">
        <div v-for="{ category, skillTrees } in allSkillTreeCategorys" :key="category.id">
          <div class="text-primary-40 py-0.5 text-sm">
            {{ category.name }}
          </div>
          <CardRows class="pb-2">
            <CardRow
              v-for="skillTree in skillTrees"
              :key="skillTree.skillTreeId"
              class="cursor-pointer px-2 py-1.5"
              hover
              @click="skillBuild.toggleSkillTreeSelected(skillTree)"
            >
              <IconSelection :selected="skillBuild.hasSkillTree(skillTree)" class="mr-3.5" />
              {{ skillTree.name }}
            </CardRow>
          </CardRows>
        </div>
      </div>
    </template>
  </cy-popover>
</template>
