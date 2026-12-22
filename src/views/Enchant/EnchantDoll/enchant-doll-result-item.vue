<template>
  <div>
    <div class="flex items-center gap-1 py-1">
      <SimulatorRadio class="grow" :selected="selected" @click="emit('select')">
        <span class="flex flex-wrap gap-x-3 text-sm tabular-nums">
          <span>{{ t('enchant-simulator.success-rate') }} {{ getSuccessRateDisplay(result) }}</span>
          <span class="text-(--sim-muted)"
            >{{ t('enchant-simulator.result.operation-steps-quantity') }}
            {{ result.operationStepsQuantity }}</span
          >
        </span>
      </SimulatorRadio>
      <button
        class="sim-action w-11 shrink-0"
        :title="unfold ? t('global.collapse') : t('global.expand')"
        @click="unfold = !unfold"
      >
        <cy-icon :icon="unfold ? 'lucide:chevron-up' : 'lucide:chevron-down'" />
      </button>
    </div>
    <div v-if="unfold" class="mb-3 rounded-xl border border-(--sim-line) p-2 sm:p-3">
      <EnchantResult :equipment="result" />
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue'

import { EnchantEquipment } from '@/lib/Enchant/Enchant'

import SimulatorRadio from '@/views/CharacterSimulator/common/simulator-radio.vue'
import { useI18n } from 'vue-i18n'

import EnchantResult from '../EnchantSimulator/enchant-result.vue'

import { getSuccessRateDisplay } from '../EnchantSimulator/utils'

interface Props {
  result: EnchantEquipment
  selected: boolean
}

interface Emits {
  (event: 'select'): void
}

defineProps<Props>()
const emit = defineEmits<Emits>()

const { t } = useI18n()

const unfold = ref(false)
</script>
