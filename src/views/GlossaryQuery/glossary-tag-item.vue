<script lang="ts" setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import Grimoire from '@/shared/Grimoire'

import type { GlossaryTag } from '@/lib/Glossary/GlossaryTag'

import GlossaryTagContentRows from '@/components/views/glossary/glossary-tag-content-rows.vue'
import QueryRow from '@/components/query/query-row.vue'

interface Props {
  tag: GlossaryTag
  expanded: boolean
}

const props = defineProps<Props>()

const { t } = useI18n()

const includedTags = computed<GlossaryTag[]>(() => Grimoire.Glossary.getIncludedTags(props.tag))
</script>

<template>
  <QueryRow :name="tag.name" icon="lucide:tag" :expanded="expanded">
    <template #summary>{{ tag.categoryText }}</template>
    <GlossaryTagContentRows :tag="tag" class="leading-relaxed" />
    <section v-if="includedTags.length">
      <h3 class="sim-title mb-2">
        {{ t('glossary-query.related-terms') }}<span class="sim-rule" />
      </h3>
      <div class="divide-y divide-(--sim-line) rounded-xl bg-(--sim-paper)">
        <QueryRow
          v-for="related in includedTags"
          :key="related.name"
          :name="related.name"
          icon="lucide:link-2"
          :expanded="false"
        >
          <template #summary>{{ related.categoryText }}</template>
          <GlossaryTagContentRows :tag="related" class="leading-relaxed" />
        </QueryRow>
      </div>
    </section>
  </QueryRow>
</template>
