<script lang="ts" setup>
import { useI18n } from 'vue-i18n'

interface Props {
  label: string
}

defineProps<Props>()

const { t } = useI18n()

const isEditing = defineModel<boolean>('isEditing', { required: true })
</script>

<template>
  <button class="paper-action" @click="isEditing = !isEditing">
    <cy-icon :icon="isEditing ? 'lucide:arrow-left' : 'lucide:list-plus'" />
    {{ isEditing ? t('character-simulator.equipment-basic-editor.back-to-adjust') : label }}
  </button>
</template>
