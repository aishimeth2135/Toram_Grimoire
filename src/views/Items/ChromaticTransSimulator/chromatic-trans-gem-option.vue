<script lang="ts" setup>
import { useI18n } from 'vue-i18n'

import type { ChromaticTransGem } from '@/lib/ChromaticTrans'

import PaperRadio from '@/components/ui/form/paper-radio.vue'

import ChromaticTransSwatch from './chromatic-trans-swatch.vue'
import { gemKeys } from './setup'

interface Props {
  gem: ChromaticTransGem
  color: number
  selected?: boolean
}
interface Emits {
  (evt: 'select'): void
  (evt: 'preview'): void
  (evt: 'leave'): void
}

withDefaults(defineProps<Props>(), { selected: false })
const emit = defineEmits<Emits>()

const { t } = useI18n()
</script>

<template>
  <PaperRadio
    :selected="selected"
    class="no-container:max-sm:gap-1 no-container:max-sm:px-1 @max-[23.75rem]:gap-1 @max-[23.75rem]:px-1"
    :class="{ 'bg-primary-selected': selected }"
    @click="emit('select')"
    @mouseenter="emit('preview')"
    @mouseleave="emit('leave')"
    @focus="emit('preview')"
    @blur="emit('leave')"
  >
    <ChromaticTransSwatch :color="color" class="h-7 w-8" />
    <span class="text-balance" :class="{ 'text-primary-ink': selected }">{{
      t(gemKeys[gem])
    }}</span>
  </PaperRadio>
</template>
