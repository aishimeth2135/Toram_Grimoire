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
    :class="
      level === 'primary' ? 'sim-paper' : 'rounded-xl border border-(--sim-line) bg-(--sim-paper)'
    "
  >
    <button
      type="button"
      class="hover:bg-primary-5 flex min-h-12 w-full cursor-pointer items-center gap-2 px-4 py-2 text-left"
      :class="{ 'border-b border-(--sim-line)': expanded }"
      @click="expanded = !expanded"
    >
      <span v-if="level === 'primary'" class="sim-title">{{ title }}<span class="sim-rule" /></span>
      <span v-else class="flex min-w-0 grow items-center gap-2"
        ><cy-icon icon="lucide:table" class="text-primary-70 shrink-0" />{{ title }}</span
      >
      <span class="text-primary-80 flex shrink-0 items-center gap-1 text-sm">
        {{ expanded ? t('global.collapse') : t('global.expand') }}
        <cy-icon
          :icon="expanded ? 'lucide:chevron-up' : 'lucide:chevron-down'"
          class="text-primary-80"
        />
      </span>
    </button>
    <slot v-if="expanded" />
  </section>
</template>
