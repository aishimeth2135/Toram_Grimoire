<!-- this component is splitted to handle EnchantStepStat -->
<template>
  <div class="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-2">
    <div class="flex grow flex-wrap items-center justify-between gap-2">
      <span
        class="inline-flex items-center gap-1"
        :class="{ 'text-(--sim-loss)': !stat.valid || stat.value < 0 }"
      >
        <cy-icon v-if="!stat.valid" icon="lucide:circle-x" />
        {{ stat.showBase() }}
      </span>
      <span
        class="inline-flex items-center gap-1 text-sm whitespace-nowrap text-(--sim-muted) tabular-nums"
      >
        <template v-if="rootState.statDisplayMode === 0"
          ><cy-icon icon="lucide:sparkles" small />{{ potentialEffect }} pt</template
        >
        <template v-else
          ><cy-icon icon="lucide:box" small />{{ materialPoint.title }}
          {{ materialPoint.value }}</template
        >
      </span>
    </div>
    <div class="ml-auto flex items-center">
      <cy-input-counter
        v-model:value="stat.value /* eslint-disable-line vue/no-mutating-props */"
        class="enchant-counter"
        inline
        max-button
        min-button
        input-width="3.25rem"
        :range="[stat.limit.min, stat.limit.max]"
        :disabled="!stat.valid"
      />
      <button class="sim-action w-11" :title="t('global.remove')" @click="stat.remove()">
        <cy-icon icon="lucide:x" />
      </button>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, inject } from 'vue'
import { useI18n } from 'vue-i18n'

import { trimFloatStringZero } from '@/shared/utils/string'

import { EnchantStepStat } from '@/lib/Enchant/Enchant'

import { EnchantSimulatorInjectionKey } from '../injection-keys'

interface Props {
  stat: EnchantStepStat
}

const props = defineProps<Props>()

const { t, tm } = useI18n()

const { rootState } = inject(EnchantSimulatorInjectionKey)!

const potentialEffect = computed(() =>
  trimFloatStringZero(props.stat.finalPotentialEffect.toFixed(2))
)

const materialPoint = computed(() => {
  const mp = props.stat.materialPointCost
  const titles = tm('enchant-simulator.material-point-type-list') as string[]
  return {
    title: titles[mp.type],
    value: mp.value,
  }
})
</script>
