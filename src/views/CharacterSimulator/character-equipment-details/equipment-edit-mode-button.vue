<script lang="ts" setup>
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const isEditing = defineModel<boolean>('isEditing', { required: true })
</script>

<template>
  <div class="paper-tabs grid w-full grid-cols-2">
    <button class="paper-action" :class="{ active: !isEditing }" @click="isEditing = false">
      <cy-icon icon="lucide:sliders-horizontal" />{{
        t('character-simulator.browse-equipments.adjust')
      }}
    </button>
    <button class="paper-action" :class="{ active: isEditing }" @click="isEditing = true">
      <cy-icon icon="lucide:list" />{{ t('character-simulator.browse-equipments.choose') }}
    </button>
  </div>
</template>
