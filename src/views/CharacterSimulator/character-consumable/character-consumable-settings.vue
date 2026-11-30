<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'

import type { ConsumableBuild } from '@/lib/Character/ConsumableBuild'

import CharacterConsumableCategory from './character-consumable-category.vue'

interface Props {
  consumableBuild: ConsumableBuild
  disabled: boolean
}

defineProps<Props>()

const { t } = useI18n()

const itemDetailVisible = ref(true)
</script>

<template>
  <div class="flex items-center py-2">
    <cy-button-check v-model:selected="itemDetailVisible">
      {{ t('character-simulator.registlet-build.show-detail') }}
    </cy-button-check>
  </div>
  <div
    v-if="consumableBuild.items.length > 0"
    class="max-w-2xl space-y-4 pt-1.5"
    :class="{ 'opacity-50': disabled }"
  >
    <CharacterConsumableCategory
      v-for="category in consumableBuild.categorys"
      :key="category.base.id"
      :category="category"
      :detail-visible="itemDetailVisible"
    />
  </div>
  <cy-default-tips v-else>
    {{ t('character-simulator.consumable-build.default-tips') }}
  </cy-default-tips>
</template>
