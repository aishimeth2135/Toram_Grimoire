<script lang="ts" setup>
import type { SkillTree, SkillTreeCategory } from '@/lib/Skill/Skill'

interface Props {
  categories: SkillTreeCategory[]
  category: SkillTreeCategory
  tree: SkillTree | null
}
interface Emits {
  (evt: 'category', category: SkillTreeCategory): void
  (evt: 'tree', tree: SkillTree): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const icons: Record<number, string> = {
  0: 'lucide:swords',
  1: 'lucide:shield-plus',
  2: 'lucide:heart-pulse',
  3: 'lucide:hammer',
  4: 'lucide:book-open',
  5: 'lucide:shapes',
}

const selectCategory = (id: number | null) => {
  const category = props.categories.find(item => item.id === id)
  if (category && category !== props.category) {
    emit('category', category)
  }
}

const choose = (tree: SkillTree) => {
  if (props.tree !== tree) {
    emit('tree', tree)
  }
}
</script>

<template>
  <nav class="paper-surface min-w-0 p-2">
    <cy-tabs class="sq-categories" :model-value="category.id" @update:model-value="selectCategory">
      <cy-tab
        v-for="item in categories"
        :key="item.id"
        :value="item.id"
        class="flex items-center justify-center gap-1.5 p-0.75!"
      >
        <cy-icon :icon="icons[item.id] ?? 'lucide:layers'" class="text-inherit" />
        {{ item.name }}
      </cy-tab>
    </cy-tabs>
    <div class="sq-trees">
      <button
        v-for="item in category.skillTrees"
        :key="item.skillTreeId"
        class="paper-action"
        :class="{ active: tree === item }"
        @click="choose(item)"
      >
        {{ item.name }}
      </button>
    </div>
  </nav>
</template>
