<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'

import type { CharacterEquipment } from '@/lib/Character/CharacterEquipment'

import BrowseEquipmentInfoSimplified from './browse-equipment-info-simplified.vue'
import BrowseEquipmentsItemWrapper from './browse-equipments-item-wrapper.vue'
import EquipmentBrowseActions from './equipment-browse-actions.vue'
import EquipmentBrowseTitle from './equipment-browse-title.vue'

interface Props {
  equipment: CharacterEquipment
  equipped?: boolean
  invalid?: boolean
  pickForEdit?: (equipment: CharacterEquipment) => void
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

const expanded = ref(false)
const { t } = useI18n()
</script>

<template>
  <BrowseEquipmentsItemWrapper
    :equipment="equipment"
    :equipped="equipped"
    :selected="selectedEquipment === equipment"
  >
    <div class="flex items-center">
      <button
        class="flex min-h-16 min-w-0 grow cursor-pointer items-center gap-2 px-3 py-2 text-left"
        @click="pickForEdit ? pickForEdit(equipment) : (selectedEquipment = equipment)"
      >
        <EquipmentBrowseTitle :equipment="equipment" :equipped="equipped" />
        <span
          v-if="invalid"
          class="text-loss shrink-0 text-sm"
          :title="t('character-simulator.workbench.incompatible')"
          >{{ t('character-simulator.browse-equipments.incompatible') }}</span
        >
        <cy-icon
          v-else-if="!pickForEdit || selectedEquipment === equipment"
          :icon="selectedEquipment === equipment ? 'lucide:check' : 'lucide:chevron-right'"
          class="text-primary-mark"
        />
      </button>
      <button
        v-if="pickForEdit && equipment.stats.length"
        class="paper-action w-11 shrink-0"
        :class="{ active: expanded }"
        @click="expanded = !expanded"
      >
        <cy-icon :icon="expanded ? 'lucide:chevron-up' : 'lucide:chevron-down'" />
      </button>
    </div>
    <BrowseEquipmentInfoSimplified v-if="pickForEdit && expanded" :equipment="equipment" />
    <template v-if="selectedEquipment === equipment">
      <EquipmentBrowseActions @copy="emit('copy')" @remove="emit('remove')" />
    </template>
  </BrowseEquipmentsItemWrapper>
</template>
