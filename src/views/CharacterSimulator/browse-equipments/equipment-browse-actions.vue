<script lang="ts" setup>
import { useI18n } from 'vue-i18n'

interface Emits {
  (evt: 'copy'): void
  (evt: 'remove'): void
}

const emit = defineEmits<Emits>()

const { t } = useI18n()
</script>

<template>
  <div class="flex items-center justify-end gap-3 border-t border-(--sim-line) px-3 text-sm">
    <button class="sim-action" @click="emit('copy')">
      <cy-icon icon="lucide:copy" />{{ t('global.copy') }}
    </button>
    <button class="sim-action text-(--sim-loss)!" @click="emit('remove')">
      <cy-icon icon="lucide:trash" />{{ t('global.remove') }}
    </button>
  </div>
</template>
