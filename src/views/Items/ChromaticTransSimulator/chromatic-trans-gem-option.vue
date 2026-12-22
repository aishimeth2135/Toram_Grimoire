<script lang="ts" setup>
import { useI18n } from 'vue-i18n'

import type { ChromaticTransGem } from '@/lib/ChromaticTrans'

import SimulatorRadio from '@/views/CharacterSimulator/common/simulator-radio.vue'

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
  <SimulatorRadio
    :selected="selected"
    class="@max-[380px]:gap-1 @max-[380px]:px-1"
    :class="{ 'bg-primary-10': selected }"
    @click="emit('select')"
    @mouseenter="emit('preview')"
    @mouseleave="emit('leave')"
    @focus="emit('preview')"
    @blur="emit('leave')"
  >
    <ChromaticTransSwatch :color="color" class="h-7 w-8" />
    <span class="text-balance" :class="{ 'text-primary-80': selected }">{{ t(gemKeys[gem]) }}</span>
  </SimulatorRadio>
</template>
