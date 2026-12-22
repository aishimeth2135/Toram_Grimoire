<script lang="ts" setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import { useToggleList } from '@/shared/composables/State'

import { CharacterEquipment, type EquipmentTypes } from '@/lib/Character/CharacterEquipment'

import PaperChoice from '@/components/ui/form/paper-choice.vue'
import PaperMenu from '@/components/ui/overlay/paper-menu.vue'

import { useEquipmentsDisplayedItems } from './setup'

interface Props {
  defaults: EquipmentTypes[]
}

const props = defineProps<Props>()

const types = defineModel<EquipmentTypes[]>({ required: true })

const { t } = useI18n()
const { displayedItems, allTypes } = useEquipmentsDisplayedItems()
const { itemSelected, toggleItem } = useToggleList(types)

const allSelected = computed(() => allTypes.every(itemSelected))

const changed = computed(
  () => types.value.length !== props.defaults.length || !props.defaults.every(itemSelected)
)
</script>

<template>
  <PaperMenu :title="t('character-simulator.equipment-basic-editor.equipment-type')">
    <template #trigger="{ shown }">
      <button
        class="paper-action relative w-11"
        :class="{ active: shown || changed }"
        :title="t('character-simulator.equipment-basic-editor.equipment-type')"
      >
        <cy-icon icon="lucide:funnel" width="1.25rem" />
        <span
          v-if="changed"
          class="bg-primary-solid text-on-primary absolute top-0 right-0 rounded-full px-1 text-xs"
          >{{ types.length }}</span
        >
      </button>
    </template>
    <template #default>
      <div
        v-for="[key, options] in displayedItems"
        :key="key"
        class="border-line grid grid-cols-2 gap-1 border-b py-1 last:border-0"
      >
        <PaperChoice
          v-for="type in options"
          :key="type"
          :selected="itemSelected(type)"
          @click="toggleItem(type)"
        >
          <cy-icon :icon="CharacterEquipment.getImagePath(type)" />
          {{ CharacterEquipment.getTypeText(type) }}
        </PaperChoice>
      </div>
    </template>
    <template #actions>
      <PaperChoice :selected="allSelected" @click="types = allSelected ? [] : allTypes.slice()">{{
        t('global.select-all')
      }}</PaperChoice>
      <button class="paper-action" @click="types = defaults.slice()">
        {{ t('global.reset') }}
      </button>
    </template>
  </PaperMenu>
</template>
