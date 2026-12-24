<script lang="ts" setup>
import { type VNodeChild, ref } from 'vue'
import { useI18n } from 'vue-i18n'

interface Props {
  title: string
  level?: 'primary' | 'secondary'
  defaultExpanded?: boolean
}
interface Slots {
  default(): VNodeChild
}

const props = withDefaults(defineProps<Props>(), {
  level: 'primary',
  defaultExpanded: false,
})
defineSlots<Slots>()

const { t } = useI18n()
const expanded = ref(props.defaultExpanded)
</script>

<template>
  <section
    class="min-w-0 overflow-clip"
    :class="level === 'primary' ? 'paper-surface' : 'border-line bg-paper rounded-xl border'"
  >
    <button
      type="button"
      class="hover:bg-primary-tint flex min-h-12 w-full cursor-pointer items-center gap-2 px-4 py-2 text-left"
      :class="{ 'border-line border-b': expanded }"
      @click="expanded = !expanded"
    >
      <span v-if="level === 'primary'" class="paper-title"
        >{{ title }}<span class="paper-rule"
      /></span>
      <span v-else class="flex min-w-0 grow items-center gap-2"
        ><cy-icon icon="lucide:table" class="text-primary-mark shrink-0" />{{ title }}</span
      >
      <span class="text-primary-ink flex shrink-0 items-center gap-1 text-sm">
        {{ expanded ? t('global.collapse') : t('global.expand') }}
        <cy-icon
          :icon="expanded ? 'lucide:chevron-up' : 'lucide:chevron-down'"
          class="text-primary-ink"
        />
      </span>
    </button>
    <slot v-if="expanded" />
  </section>
</template>
