<script lang="ts" setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import CommonSwitchModeButtonVertical from './common-switch-mode-button-vertical.vue'

interface Props {
  vertical?: boolean
}

withDefaults(defineProps<Props>(), {
  vertical: false,
})

const { t } = useI18n()

const isEditing = defineModel<boolean>('isEditing', { required: true })

const isPreview = computed({
  get() {
    return !isEditing.value
  },
  set(value) {
    isEditing.value = !value
  },
})
</script>

<template>
  <CommonSwitchModeButtonVertical
    v-if="vertical"
    v-model:is-top="isPreview"
    top-icon="lucide:list"
    bottom-icon="lucide:pencil"
  />
  <div v-else class="sim-tabs grid w-full grid-cols-2">
    <button class="sim-action" :class="{ active: !isEditing }" @click="isEditing = false">
      <cy-icon icon="lucide:sliders-horizontal" />{{
        t('character-simulator.browse-equipments.adjust')
      }}
    </button>
    <button class="sim-action" :class="{ active: isEditing }" @click="isEditing = true">
      <cy-icon icon="lucide:list" />{{ t('character-simulator.browse-equipments.choose') }}
    </button>
  </div>
</template>
