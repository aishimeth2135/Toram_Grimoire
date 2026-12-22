<script lang="ts" setup>
import { ref } from 'vue'

import type { EquipmentTraitItem } from '@/lib/EquipmentTrait'

import EquipmentTraitCaption from '@/components/views/equipment/equipment-trait-caption.vue'

import PaperRadio from '@/components/ui/form/paper-radio.vue'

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
      <PaperRadio class="grow" :selected="selected" @click="emit('select')">
        {{ traitItem.name }}
      </PaperRadio>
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
