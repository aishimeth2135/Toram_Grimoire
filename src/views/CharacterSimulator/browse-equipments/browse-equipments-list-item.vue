<script lang="ts" setup>
import { useI18n } from 'vue-i18n'

import { useDevice } from '@/shared/composables/Device'

import type { CharacterEquipment } from '@/lib/Character/CharacterEquipment'

import BrowseEquipmentInfoSimplified from './browse-equipment-info-simplified.vue'
import BrowseEquipmentsItemWrapper from './browse-equipments-item-wrapper.vue'
import EquipmentBrowseActions from './equipment-browse-actions.vue'
import EquipmentBrowseTitle from './equipment-browse-title.vue'

interface Props {
  equipment: CharacterEquipment
  equipped?: boolean
  invalid?: boolean
}

interface Emits {
  (evt: 'copy'): void
  (evt: 'remove'): void
}

withDefaults(defineProps<Props>(), { equipped: false, invalid: false })

const emit = defineEmits<Emits>()

const selectedEquipment = defineModel<CharacterEquipment | null>('selectedEquipment', {
  required: true,
})

const { device } = useDevice()
const { t } = useI18n()
</script>

<template>
  <BrowseEquipmentsItemWrapper
    :equipment="equipment"
    :equipped="equipped"
    :selected="selectedEquipment === equipment"
  >
    <button
      class="flex min-h-16 w-full cursor-pointer items-center gap-2 px-3 py-2 text-left"
      @click="selectedEquipment = equipment"
    >
      <EquipmentBrowseTitle :equipment="equipment" :equipped="equipped" />
      <span
        v-if="invalid"
        class="shrink-0 text-sm text-(--sim-loss)"
        :title="t('character-simulator.workbench.incompatible')"
        >{{ t('character-simulator.browse-equipments.incompatible') }}</span
      >
      <cy-icon
        v-else
        :icon="selectedEquipment === equipment ? 'lucide:check' : 'lucide:chevron-right'"
        class="text-primary-70"
      />
    </button>
    <template v-if="selectedEquipment === equipment">
      <BrowseEquipmentInfoSimplified v-if="device.isMobile" :equipment="equipment" />
      <EquipmentBrowseActions @copy="emit('copy')" @remove="emit('remove')" />
    </template>
  </BrowseEquipmentsItemWrapper>
</template>
