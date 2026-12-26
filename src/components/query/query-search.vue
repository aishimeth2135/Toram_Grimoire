<script lang="ts" setup>
import { computed, useTemplateRef } from 'vue'
import { useI18n } from 'vue-i18n'

import { useElementWidthInRem } from '@/shared/composables/ElementObserver'

import PaperSearch from '@/components/ui/form/paper-search.vue'

interface Props {
  placeholder: string
}

defineProps<Props>()

const query = defineModel<string>({ required: true })

const { t } = useI18n()
const field = useTemplateRef('field')
const width = useElementWidthInRem(field)
const compact = computed(() => width.value < 26)
</script>

<template>
  <div ref="field" class="group min-w-0 flex-1">
    <PaperSearch
      v-model="query"
      class="max-sm:gap-1! max-sm:px-2!"
      :placeholder="compact ? t('global.search') : placeholder"
    />
    <p
      v-if="compact && !query"
      class="paper-surface text-muted pointer-events-none absolute inset-x-0 bottom-full mb-1 hidden px-3 py-2 text-sm group-focus-within:block"
    >
      {{ placeholder }}
    </p>
  </div>
</template>
