<script lang="ts" setup>
import { nextTick, ref, useTemplateRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import type { CharacterEquipment } from '@/lib/Character/CharacterEquipment'

import PaperPanel from '@/components/ui/overlay/paper-panel.vue'
import BrowseEquipmentEquippedItems from '../browse-equipments/browse-equipment-equipped-items.vue'
import BrowseEquipmentsMain from '../browse-equipments/browse-equipments-main.vue'

interface Props {
  inline: boolean
}

const props = defineProps<Props>()

const equipment = defineModel<CharacterEquipment | null>('equipment', { required: true })
const open = defineModel<boolean>('open', { required: true })

const { t } = useI18n()
const panelContent = useTemplateRef('panelContent')
const appending = ref(false)
const showAll = ref(false)
const loadedAll = ref(false)

// Moving the list between DOM parents resets scrollTop in Chrome.
const positions = new Map<boolean, { element: HTMLElement; top: number }>()

const rememberPosition = (event: Event) => {
  const element = event.target
  if (
    element instanceof HTMLElement &&
    element.clientHeight > 0 &&
    element.scrollHeight > element.clientHeight &&
    (props.inline || panelContent.value)
  ) {
    positions.set(showAll.value, { element, top: element.scrollTop })
  }
}

watch([panelContent, showAll, () => props.inline], async () => {
  const position = positions.get(showAll.value)
  if (position && (panelContent.value || props.inline)) {
    await nextTick()
    position.element.scrollTop = position.top
  }
})

// A search input would also clear its value when Escape dismisses the panel.
const handleEscape = (event: KeyboardEvent) => {
  if (open.value && event.target instanceof HTMLInputElement && event.target.type === 'search') {
    event.preventDefault()
    open.value = false
  }
}

const pick = (item: CharacterEquipment) => {
  equipment.value = item
  open.value = false
}
</script>

<template>
  <PaperPanel
    v-if="open && !appending"
    :title="t('character-simulator.equipment-basic-editor.select-equipment-to-edit-tips')"
    @close="open = false"
  >
    <div ref="panelContent" class="h-[min(72dvh,42rem)]" />
  </PaperPanel>
  <!-- Move the same picker into the panel to retain filters and scroll positions. -->
  <Teleport :to="panelContent" :disabled="!panelContent">
    <section
      v-show="inline || panelContent"
      class="flex h-full min-h-0 min-w-0 flex-col overflow-hidden"
      :class="{ 'paper-surface w-[clamp(21.25rem,27%,23.75rem)] shrink-0': inline }"
      @keydown.esc="handleEscape"
      @scroll.capture="rememberPosition"
    >
      <h2 v-if="inline" class="paper-title m-3 flex-none!">
        {{ t('character-simulator.equipment-basic-editor.select-equipment-to-edit-tips')
        }}<span class="paper-rule" />
      </h2>
      <div class="paper-tabs grid shrink-0 grid-cols-2" :class="{ 'mx-2': inline }">
        <button class="paper-action" :class="{ active: !showAll }" @click="showAll = false">
          <cy-icon icon="lucide:check" />{{ t('character-simulator.browse-equipments.equipped') }}
        </button>
        <button
          class="paper-action"
          :class="{ active: showAll }"
          @click="loadedAll = showAll = true"
        >
          <cy-icon icon="lucide:list" />{{ t('global.all') }}
        </button>
      </div>
      <BrowseEquipmentEquippedItems
        v-show="!showAll"
        v-model:selected-equipment="equipment"
        :pick-for-edit="inline ? undefined : pick"
        class="mt-2 min-h-0 grow overflow-y-auto"
      />
      <BrowseEquipmentsMain
        v-if="loadedAll"
        v-show="showAll"
        v-model:appending="appending"
        v-model:selected-equipment="equipment"
        :pick-for-edit="inline ? undefined : pick"
        class="min-h-0 grow"
      />
    </section>
  </Teleport>
</template>
