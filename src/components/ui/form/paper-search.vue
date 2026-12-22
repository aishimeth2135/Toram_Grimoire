<script lang="ts" setup>
import { useTemplateRef } from 'vue'
import { useI18n } from 'vue-i18n'

interface Props {
  placeholder: string
}

defineProps<Props>()

const query = defineModel<string>({ required: true })

const { t } = useI18n()

const input = useTemplateRef('input')

const clear = () => {
  query.value = ''
  input.value?.focus()
}
</script>

<template>
  <div class="paper-field focus-within:border-primary-50! min-w-0">
    <cy-icon icon="lucide:search" />
    <input
      ref="input"
      v-model="query"
      type="search"
      :placeholder="placeholder"
      class="bg-transparent! [&::-webkit-search-cancel-button]:appearance-none"
    />
    <button
      v-if="query"
      type="button"
      class="paper-action -mx-2 min-h-[42px]! w-10 shrink-0"
      :title="t('global.clear')"
      @click="clear"
    >
      <cy-icon icon="lucide:x" />
    </button>
  </div>
</template>
