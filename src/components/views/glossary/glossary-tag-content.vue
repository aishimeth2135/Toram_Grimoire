<template>
  <div class="text-ink px-3 py-1">
    <header class="flex min-h-11 items-center gap-2">
      <cy-icon v-if="!sub" icon="lucide:tag" class="text-gold" />
      <component
        :is="sub ? 'button' : 'h3'"
        class="flex min-h-11 min-w-0 grow flex-wrap items-center gap-x-2 text-left"
        :class="{ 'text-primary-ink hover:bg-primary-tint cursor-pointer rounded-lg px-2': sub }"
        @click="sub && (detailVisible = !detailVisible)"
      >
        <span>{{ tag.name }}</span>
        <span v-if="tag.categoryText" class="text-muted text-sm">{{ tag.categoryText }}</span>
        <cy-icon
          v-if="sub"
          :icon="detailVisible ? 'lucide:chevron-up' : 'lucide:chevron-down'"
          class="ml-auto"
        />
      </component>
    </header>
    <GlossaryTagContentRows v-if="!sub || detailVisible" class="pb-3 leading-relaxed" :tag="tag" />
    <div v-if="includedTags.length" class="divide-line border-line -mx-3 divide-y border-t">
      <GlossaryTagContent v-for="item in includedTags" :key="item.name" :tag="item" sub />
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue'

import Grimoire from '@/shared/Grimoire'

import { GlossaryTag } from '@/lib/Glossary/GlossaryTag'

import GlossaryTagContentRows from './glossary-tag-content-rows.vue'

interface Props {
  tag: GlossaryTag
  sub?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  sub: false,
})

const detailVisible = ref(false)

const includedTags = computed(() => (props.sub ? [] : Grimoire.Glossary.getIncludedTags(props.tag)))
</script>
