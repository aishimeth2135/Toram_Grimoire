<script lang="ts" setup>
import { ref } from 'vue'

import type { EquipmentTraitItem } from '@/lib/EquipmentTrait'

import EquipmentTraitCaption from '@/components/common/equipment-trait-caption.vue'

interface Props {
  traitItem: EquipmentTraitItem
  selected: boolean
}

interface Emits {
  (evt: 'select'): void
}

defineProps<Props>()
const emit = defineEmits<Emits>()

const showDetail = ref(false)
</script>

<template>
  <div class="border-b border-(--sim-line)">
    <div class="flex items-center">
      <button
        class="sim-action min-w-0 grow justify-start! text-left"
        :class="{ active: selected }"
        @click="emit('select')"
      >
        <cy-icon :icon="selected ? 'lucide:circle-dot' : 'lucide:circle'" />{{ traitItem.name }}
      </button>
      <button class="sim-action w-11 shrink-0" @click="showDetail = !showDetail">
        <cy-icon :icon="showDetail ? 'lucide:chevron-up' : 'lucide:chevron-down'" />
      </button>
    </div>
    <EquipmentTraitCaption
      v-if="showDetail"
      :trait-item="traitItem"
      class="px-2 pb-3 text-sm text-(--sim-muted)"
    />
  </div>
</template>
