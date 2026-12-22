<script lang="ts" setup>
import { type VNodeChild, ref } from 'vue'
import { useI18n } from 'vue-i18n'

interface Props {
  title: string
  titleIcon: string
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
  <section class="sim-paper min-w-0 overflow-clip">
    <div class="border-primary-10 border-b">
      <button
        type="button"
        class="flex w-full cursor-pointer items-center gap-2 text-left"
        :class="level === 'primary' ? 'px-4 py-3' : 'px-3 py-2.5'"
        @click="expanded = !expanded"
      >
        <div
          class="gap-icon text-primary-70 flex items-center"
          :class="{ 'text-sm': level === 'secondary' }"
        >
          <cy-icon :icon="titleIcon" />
          {{ title }}
        </div>
        <span class="sim-rule" />
        <span class="gap-icon flex shrink-0 items-center text-sm text-(--sim-muted)">
          <cy-icon small :icon="expanded ? 'lucide:chevron-up' : 'lucide:chevron-down'" />
          {{ expanded ? t('global.collapse') : t('global.expand') }}
        </span>
      </button>
    </div>
    <slot v-if="expanded" />
  </section>
</template>
