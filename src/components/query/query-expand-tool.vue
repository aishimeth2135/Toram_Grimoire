<script lang="ts" setup>
import { useI18n } from 'vue-i18n'

import QueryTool from './query-tool.vue'

const expanded = defineModel<boolean>({ required: true })

const { t } = useI18n()
</script>

<template>
  <QueryTool
    :label="t(expanded ? 'global.collapse' : 'global.expand')"
    :title="t(expanded ? 'common.item-query.collapse-all' : 'common.item-query.expand-all')"
    :icon="expanded ? 'lucide:chevrons-down-up' : 'lucide:chevrons-up-down'"
    :active="expanded"
    @click="expanded = !expanded"
  />
</template>
