<template>
  <div v-if="currentCharacter" class="paper-theme space-y-3">
    <CharacterComboItem
      v-for="(combo, index) in currentCharacter.comboBuild.combos"
      :key="combo.instanceId"
      :index="index"
      :combo="combo"
    />
    <button
      type="button"
      class="sim-action w-full border border-(--sim-line) bg-(--sim-paper)"
      @click="currentCharacter.comboBuild.appendCombo()"
    >
      <cy-icon icon="lucide:plus" />
      {{ t('character-simulator.combo.add-combo') }}
    </button>
    <div class="flex items-start gap-2 text-sm text-(--sim-muted)">
      <cy-icon icon="lucide:info" small class="icon-first-line" />
      <div class="space-y-1">
        <p>{{ t('character-simulator.combo.tips.0') }}</p>
        <p>{{ t('character-simulator.combo.tips.1') }}</p>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { storeToRefs } from 'pinia'
import { useI18n } from 'vue-i18n'

import { useCharacterStore } from '@/stores/views/character'

import CharacterComboItem from './character-combo-item.vue'

defineOptions({
  name: 'CharacterCombo',
})

const { t } = useI18n()
const { currentCharacter } = storeToRefs(useCharacterStore())
</script>
