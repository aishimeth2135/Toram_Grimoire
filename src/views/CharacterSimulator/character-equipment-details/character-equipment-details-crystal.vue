<script lang="ts" setup>
import { useI18n } from 'vue-i18n'

import { EquipmentCrystal } from '@/lib/Character/CharacterEquipment'

import CharacterEquipmentDetailsStats from './character-equipment-details-stats.vue'

interface Props {
  crystal: EquipmentCrystal
}
interface Emits {
  (evt: 'remove', crystal: EquipmentCrystal): void
}

defineProps<Props>()
const emit = defineEmits<Emits>()

const { t } = useI18n()
</script>

<template>
  <div class="min-w-0">
    <div class="flex items-center gap-2">
      <h3 class="text-ink flex min-w-0 grow items-center gap-2 wrap-anywhere">
        <cy-icon :icon="crystal.crystalIconPath" class="shrink-0" />
        {{ crystal.name }}
        <span class="paper-rule" />
      </h3>
      <button
        class="paper-action w-11 shrink-0"
        :title="t('global.remove')"
        @click="emit('remove', crystal)"
      >
        <cy-icon icon="lucide:x" />
      </button>
    </div>
    <CharacterEquipmentDetailsStats
      :stats="crystal.stats"
      group-restrictions
      class="px-1 text-sm"
    />
  </div>
</template>
