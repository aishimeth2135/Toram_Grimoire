<script lang="ts" setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import {
  BASE_GEMS,
  type ChromaticTransContainer,
  type ChromaticTransGem,
  type ChromaticTransStep,
} from '@/lib/ChromaticTrans'

import ChromaticTransGemOption from './chromatic-trans-gem-option.vue'

const groupKeys = {
  base: 'chromatic-trans-simulator.base',
  shade: 'chromatic-trans-simulator.shade',
  grayscale: 'chromatic-trans-simulator.grayscale',
  narrow: 'chromatic-trans-simulator.narrow',
  mix: 'chromatic-trans-simulator.mix',
} as const satisfies { [K in GemGroup['id']]: `chromatic-trans-simulator.${K}` }

interface Props {
  container: ChromaticTransContainer
  step: ChromaticTransStep
}
interface Emits {
  (evt: 'select', gem: ChromaticTransGem): void
  (evt: 'preview', gem: ChromaticTransGem | null): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

interface GemGroup {
  id: 'base' | 'shade' | 'grayscale' | 'narrow' | 'mix'
  gems: ChromaticTransGem[]
}

const { t } = useI18n()

function gemColor(gem: ChromaticTransGem) {
  if (gem === 'diamond' && props.step.lockedColor !== null) {
    return props.step.lockedColor
  }

  return props.container.getGemPreviewColor(props.step.index, gem)
}

const groups = computed<GemGroup[]>(() => {
  if (props.step.index === 0) {
    return [{ id: 'base', gems: [...BASE_GEMS] }]
  }

  const base = props.step.baseGem
  if (!base) {
    return []
  }

  return [
    { id: 'shade', gems: ['cat-eye', 'moonstone'] },
    { id: 'grayscale', gems: ['pearl', 'obsidian'] },
    { id: 'narrow', gems: [base, 'diamond'] },
    { id: 'mix', gems: BASE_GEMS.filter(gem => gem !== base) },
  ]
})
</script>

<template>
  <div class="@container space-y-4">
    <section v-for="group in groups" :key="group.id">
      <h3 class="paper-title mb-2">{{ t(groupKeys[group.id]) }}<span class="paper-rule" /></h3>
      <div class="grid gap-x-1 gap-y-0.5 @xs:grid-cols-2 @min-[23.75rem]:gap-x-3">
        <ChromaticTransGemOption
          v-for="gem in group.gems"
          :key="gem"
          :gem="gem"
          :color="gemColor(gem)"
          :selected="step.gem === gem"
          @select="emit('select', gem)"
          @preview="emit('preview', gem)"
          @leave="emit('preview', null)"
        />
      </div>
      <div v-if="group.id === 'grayscale'" class="text-muted mt-1 px-2 text-sm">
        <div>
          {{ t('chromatic-trans-simulator.grayscale-tips-1') }}
        </div>
        <div>
          {{ t('chromatic-trans-simulator.grayscale-tips-2') }}
        </div>
      </div>
    </section>
  </div>
</template>
