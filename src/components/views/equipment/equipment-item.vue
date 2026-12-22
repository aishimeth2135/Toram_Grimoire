<template>
  <cy-list-item :selected="selected" :pure="disabled">
    <div class="flex w-full items-center" :class="{ 'opacity-50': disabled }">
      <EquipmentTitle :equipment="equipment" :class="{ 'text-primary-80': current }" />
      <cy-icon v-if="current" icon="lucide:locate-fixed" class="ml-auto text-(--sim-positive)" />
      <slot name="title-end" />
    </div>
    <div v-if="$slots.content" class="w-full">
      <slot name="content" />
    </div>
  </cy-list-item>
</template>

<script lang="ts" setup>
import { CharacterEquipment } from '@/lib/Character/CharacterEquipment'

import EquipmentTitle from './equipment-title.vue'

interface Props {
  equipment: CharacterEquipment
  disabled?: boolean
  current?: boolean
  selected?: boolean
}

withDefaults(defineProps<Props>(), {
  disabled: false,
  current: false,
  selected: false,
})
</script>
