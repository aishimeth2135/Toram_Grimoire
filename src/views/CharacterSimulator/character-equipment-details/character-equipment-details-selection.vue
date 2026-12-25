<script lang="ts" setup>
import { CharacterEquipmentEditModes } from './setup'

interface Props {
  mode: CharacterEquipmentEditModes
}
interface Emits {
  (evt: 'edit', mode: CharacterEquipmentEditModes): void
}

defineProps<Props>()
const emit = defineEmits<Emits>()
</script>

<template>
  <cy-tab
    :value="mode"
    class="hover:bg-primary-tint data-[state=active]:bg-primary-selected min-h-11 w-full rounded-lg"
    @click="emit('edit', mode)"
  >
    <slot />
  </cy-tab>
</template>
