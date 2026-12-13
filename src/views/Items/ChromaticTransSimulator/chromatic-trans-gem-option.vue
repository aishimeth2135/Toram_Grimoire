<script lang="ts" setup>
import { useI18n } from 'vue-i18n'

import type { ChromaticTransGem } from '@/lib/ChromaticTrans/gems'

import CardRow from '@/components/card/card-row.vue'
import DyeColorButton from '@/components/common/dye-color-button.vue'

const gemKeys = {
  'ruby': 'chromatic-trans-simulator.gems.ruby',
  'garnet': 'chromatic-trans-simulator.gems.garnet',
  'red-agate': 'chromatic-trans-simulator.gems.red-agate',
  'topaz': 'chromatic-trans-simulator.gems.topaz',
  'citrine': 'chromatic-trans-simulator.gems.citrine',
  'peridot': 'chromatic-trans-simulator.gems.peridot',
  'emerald': 'chromatic-trans-simulator.gems.emerald',
  'beryl': 'chromatic-trans-simulator.gems.beryl',
  'sapphire': 'chromatic-trans-simulator.gems.sapphire',
  'zircon': 'chromatic-trans-simulator.gems.zircon',
  'rose-quartz': 'chromatic-trans-simulator.gems.rose-quartz',
  'lapis-lazuli': 'chromatic-trans-simulator.gems.lapis-lazuli',
  'onyx': 'chromatic-trans-simulator.gems.onyx',
  'amethyst': 'chromatic-trans-simulator.gems.amethyst',
  'red-quartz': 'chromatic-trans-simulator.gems.red-quartz',
  'tourmaline': 'chromatic-trans-simulator.gems.tourmaline',
  'cat-eye': 'chromatic-trans-simulator.gems.cat-eye',
  'moonstone': 'chromatic-trans-simulator.gems.moonstone',
  'pearl': 'chromatic-trans-simulator.gems.pearl',
  'obsidian': 'chromatic-trans-simulator.gems.obsidian',
  'diamond': 'chromatic-trans-simulator.gems.diamond',
} as const satisfies { [K in ChromaticTransGem]: `chromatic-trans-simulator.gems.${K}` }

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
  <CardRow :selected="selected" hover>
    <div
      role="button"
      tabindex="0"
      class="flex cursor-pointer items-center gap-2 px-3 py-2"
      :class="{ 'bg-primary-10 text-primary-90 ring-primary-30 ring-1 ring-inset': selected }"
      :aria-pressed="selected"
      @click="emit('select')"
      @keydown.enter.prevent="emit('select')"
      @keydown.space.prevent="emit('select')"
      @mouseenter="emit('preview')"
      @mouseleave="emit('leave')"
      @focus="emit('preview')"
      @blur="emit('leave')"
    >
      <DyeColorButton
        :color="color"
        class="pointer-events-none h-5 w-6 text-sm"
        :tabindex="-1"
        aria-hidden="true"
      />
      {{ t(gemKeys[gem]) }}
    </div>
  </CardRow>
</template>
