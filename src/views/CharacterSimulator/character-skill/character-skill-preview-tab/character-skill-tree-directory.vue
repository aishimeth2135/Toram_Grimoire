<script lang="ts" setup>
import { onMounted, useTemplateRef } from 'vue'
import { useI18n } from 'vue-i18n'

import type { SkillBuild } from '@/lib/Character/SkillBuild'
import type { SkillTree } from '@/lib/Skill/Skill'
import PaperPanel from '@/components/ui/overlay/paper-panel.vue'

import CharacterSkillPointSummary from './character-skill-point-summary.vue'

import type { SkillTreeEntry } from './setup'

interface Props {
  items: SkillTreeEntry[]
  total: ReturnType<SkillBuild['getSkillPointSum']>
  current: SkillTree | null
}
interface Emits {
  (evt: 'select', tree: SkillTree): void
  (evt: 'close'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()
const { t } = useI18n()
const rows = useTemplateRef('rows')

onMounted(() => {
  const index = props.items.findIndex(item => item.tree === props.current)
  rows.value?.children[index]?.scrollIntoView({ block: 'center' })
})
</script>

<template>
  <PaperPanel
    :title="t('character-simulator.skill-build.skill-trees-directory.title')"
    @close="emit('close')"
  >
    <div class="bg-paper border-line sticky -top-4 z-1 -mt-4 border-b pt-4 pb-2">
      <CharacterSkillPointSummary :points="total" />
      <p class="text-muted mt-1 text-sm">
        {{ t('character-simulator.skill-build.skill-trees-directory.caption') }}
      </p>
    </div>
    <div ref="rows" class="divide-line divide-y">
      <button
        v-for="{ tree, points } in items"
        :key="tree.skillTreeId"
        class="hover:bg-primary-5 grid min-h-12 w-full cursor-pointer grid-cols-[1.25rem_1fr_auto] items-center gap-1 rounded-lg px-2 py-1 text-left"
        :class="{ 'bg-primary-10 text-primary-ink font-bold': tree === current }"
        @click="emit('select', tree)"
      >
        <cy-icon v-if="tree === current" icon="lucide:chevron-right" />
        <span class="col-start-2 wrap-anywhere">{{ tree.name }}</span>
        <CharacterSkillPointSummary :points="points" hide-labels />
      </button>
    </div>
  </PaperPanel>
</template>
